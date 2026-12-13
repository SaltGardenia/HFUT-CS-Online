export interface AttNodeLike {
  /** 文件/目录名 */
  n: string;
  /** 相对课程目录的 POSIX 路径 */
  p: string;
  /** 子节点（仅目录） */
  c?: AttNodeLike[];
  /** 来源仓库 key（缺省表示无上游直链，不能下载） */
  r?: string;
}

/**
 * 附件批量选择与打包下载的纯逻辑（不碰 DOM，便于单测）。
 *
 * 选择以「相对课程目录的 POSIX 路径」为键，目录与文件共用一套路径空间：
 * 勾选目录等价于勾选其下全部文件，因此实际下载集合始终由文件路径组成。
 */

/** 收集一个目录（或文件）下的全部文件路径 */
export function collectFilePaths(node: AttNodeLike): string[] {
  if (!node.c) return [node.p];
  return node.c.flatMap(collectFilePaths);
}

/** 收集一组节点下的全部文件路径（去重，保持清单顺序） */
export function collectFiles(nodes: AttNodeLike[]): AttNodeLike[] {
  const seen = new Set<string>();
  const out: AttNodeLike[] = [];
  const walk = (list: AttNodeLike[]) => {
    for (const n of list) {
      if (n.c) {
        walk(n.c);
      } else if (!seen.has(n.p)) {
        seen.add(n.p);
        out.push(n);
      }
    }
  };
  walk(nodes);
  return out;
}

/**
 * 一个目录/文件相对当前选择集的三态：
 * - checked：其下（含自身）文件全部被选中
 * - partial：有部分被选中
 * - unchecked：都没有
 */
export function selectionState(node: AttNodeLike, selected: ReadonlySet<string>): 'checked' | 'partial' | 'unchecked' {
  const files = collectFilePaths(node);
  if (files.length === 0) return 'unchecked';
  const hit = files.filter((p) => selected.has(p)).length;
  if (hit === 0) return 'unchecked';
  return hit === files.length ? 'checked' : 'partial';
}

/** 勾选/取消一个节点（目录联动其下全部文件），返回新的选择集 */
export function toggleNode(node: AttNodeLike, selected: ReadonlySet<string>, on: boolean): Set<string> {
  const next = new Set(selected);
  for (const p of collectFilePaths(node)) {
    if (on) next.add(p);
    else next.delete(p);
  }
  return next;
}

/** 勾选/取消全部（整页范围），返回新的选择集 */
export function toggleAll(allFiles: AttNodeLike[], selected: ReadonlySet<string>, on: boolean): Set<string> {
  if (!on) return new Set();
  const next = new Set(selected);
  for (const f of allFiles) next.add(f.p);
  return next;
}

/** 文件名里不能出现在 zip 条目中的字符换成下划线 */
export function safeZipName(path: string): string {
  return path
    .split('/')
    .map((seg) => seg.replace(/[\\:*?"<>|\u0000-\u001f]/g, '_').trim() || '_')
    .join('/');
}

/** 下载用的压缩包名：<课程名>-附件-<日期>.zip */
export function zipFileName(courseName: string, date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const safeCourse = courseName.replace(/[\\/:*?"<>|]/g, '_');
  return `${safeCourse}-附件-${y}${m}${d}.zip`;
}

/* ------------------------------------------------------------ 打包下载 */

/** 参与打包下载的文件：p 为 zip 内路径，url 为 raw 直链 */
export interface DownloadItem {
  p: string;
  /** zip 内文件名（缺省取路径末段） */
  n?: string;
  url: string;
}

export interface PackProgress {
  /** 已处理（成功 + 失败）的文件数 */
  done: number;
  total: number;
  /** 正在下载的文件名 */
  current?: string;
}

export interface PackResult {
  zip: Blob;
  /** 下载失败被跳过的文件路径 */
  failed: string[];
  /** 成功打包的文件数 */
  ok: number;
}

const CONCURRENCY = 4;

/**
 * 并发下载并打成一个 zip。
 *
 * 浏览器不允许一次触发多个文件下载，所以批量下载必须合成一个压缩包。
 * 单文件失败只记录不中断——上游资料仓库偶有 404，不能因为一份文件让整批失败；
 * 全部失败时抛错，由调用方提示。
 */
export async function packFiles(
  items: DownloadItem[],
  signal?: AbortSignal,
  onProgress?: (progress: PackProgress) => void,
): Promise<PackResult> {
  const { zipSync } = await import('fflate');
  const total = items.length;
  const entries: Record<string, Uint8Array> = {};
  const failed: string[] = [];
  let done = 0;

  const report = (current?: string) => onProgress?.({ done, total, current });

  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError');
      const item = items[cursor++];
      report(item.n ?? item.p);
      try {
        const res = await fetch(item.url, { signal });
        if (!res.ok) throw new Error(String(res.status));
        entries[safeZipName(item.p)] = new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') throw err;
        failed.push(item.p);
      } finally {
        done += 1;
        report();
      }
    }
  };

  await Promise.all(Array.from({ length: Math.max(1, Math.min(CONCURRENCY, items.length)) }, worker));

  const ok = Object.keys(entries).length;
  if (ok === 0) throw new Error('所有文件都下载失败');

  // 课件多为 PDF/PPTX（已压缩），zip 只做打包不再二次压缩
  const zipped = zipSync(entries as Parameters<typeof zipSync>[0], { level: 0 });
  const buf = new Uint8Array(zipped);
  const zip = new Blob([buf], { type: 'application/zip' });
  return { zip, failed, ok };
}
