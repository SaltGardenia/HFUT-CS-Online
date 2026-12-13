import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  collectFiles,
  collectFilePaths,
  safeZipName,
  selectionState,
  toggleAll,
  toggleNode,
  zipFileName,
  type AttNodeLike,
} from '../lib/attachmentDownload';

const FILE = (n: string, p: string, extra: Partial<AttNodeLike> = {}): AttNodeLike => ({ n, p, r: 'self', ...extra });
const DIR = (n: string, p: string, c: AttNodeLike[]): AttNodeLike => ({ n, p, c, r: 'self' });

const TREE: AttNodeLike[] = [
  DIR('课件', '课件', [
    FILE('第1讲.pdf', '课件/第1讲.pdf'),
    DIR('第2讲', '课件/第2讲', [
      FILE('a.pptx', '课件/第2讲/a.pptx'),
      FILE('b.docx', '课件/第2讲/b.docx'),
    ]),
  ]),
  FILE('试题.pdf', '试题.pdf'),
  FILE('无来源.pdf', '无来源.pdf', { r: undefined }),
];

describe('附件批量选择', () => {
  it('收集目录下的全部文件路径（含深层）', () => {
    expect(collectFilePaths(TREE[0])).toEqual(['课件/第1讲.pdf', '课件/第2讲/a.pptx', '课件/第2讲/b.docx']);
  });

  it('collectFiles 只返回文件并按清单顺序展开', () => {
    const files = collectFiles(TREE);
    expect(files.map((f) => f.p)).toEqual(['课件/第1讲.pdf', '课件/第2讲/a.pptx', '课件/第2讲/b.docx', '试题.pdf', '无来源.pdf']);
  });

  it('勾选文件夹 → 其下全部文件被选中，再取消 → 全部移除', () => {
    const on = toggleNode(TREE[0], new Set(), true);
    expect([...on].sort()).toEqual(['课件/第1讲.pdf', '课件/第2讲/a.pptx', '课件/第2讲/b.docx']);
    const off = toggleNode(TREE[0], on, false);
    expect(off.size).toBe(0);
  });

  it('单个文件勾选不影响同目录其它文件', () => {
    const s = toggleNode(TREE[1], new Set(), true);
    expect([...s]).toEqual(['试题.pdf']);
  });

  it('三态：未选 / 部分 / 全选', () => {
    expect(selectionState(TREE[0], new Set())).toBe('unchecked');
    // 课件下只选一个文件 → 部分选中
    const partial = toggleNode(TREE[0]!.c![0], new Set(), true);
    expect(selectionState(TREE[0], partial)).toBe('partial');
    const full = toggleNode(TREE[0], new Set(), true);
    expect(selectionState(TREE[0], full)).toBe('checked');
  });

  it('空目录视为未选，不会误判为「全选」', () => {
    const empty = DIR('空', '空', []);
    expect(selectionState(empty, new Set())).toBe('unchecked');
    expect(collectFilePaths(empty)).toEqual([]);
  });

  it('全选 / 取消全选覆盖整页', () => {
    const all = cacheAll();
    const on = toggleAll(all, new Set(), true);
    expect(on.size).toBe(all.length);
    // 已选中的再全选不重复
    expect(toggleAll(all, on, true).size).toBe(all.length);
    expect(toggleAll(all, on, false).size).toBe(0);
  });
});

const cacheAll = () => collectFiles(TREE);

describe('zip 命名', () => {
  it('非法字符替换为下划线，保留目录层级', () => {
    expect(safeZipName('课件/第1讲:导论?.pdf')).toBe('课件/第1讲_导论_.pdf');
    expect(safeZipName('a\\b/c*d')).toBe('a_b/c_d');
  });

  it('压缩包名带课程与日期', () => {
    expect(zipFileName('操作系统', new Date(2026, 11, 14))).toBe('操作系统-附件-20261214.zip');
    expect(zipFileName('OS/网络', new Date(2026, 0, 5))).toBe('OS_网络-附件-20260105.zip');
  });
});

describe('打包下载', () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('并发拉取全部文件并打进一个 zip；单文件失败被跳过', async () => {
    const { packFiles } = await import('../lib/attachmentDownload');
    const bodies: Record<string, string> = {
      'https://x/a.pdf': 'AAA',
      'https://x/b.pdf': 'BBB',
    };
    globalThis.fetch = vi.fn(async (url: string) => {
      const body = bodies[url];
      if (!body) return new Response('nope', { status: 404 });
      return new Response(new TextEncoder().encode(body), { status: 200 });
    }) as unknown as typeof fetch;

    const progress: number[] = [];
    const res = await packFiles(
      [
        { p: 'a.pdf', n: 'a.pdf', url: 'https://x/a.pdf' },
        { p: '目录/b.pdf', n: 'b.pdf', url: 'https://x/b.pdf' },
        { p: 'missing.pdf', n: 'missing.pdf', url: 'https://x/missing.pdf' },
      ],
      undefined,
      (p) => progress.push(p.done),
    );

    expect(res.ok).toBe(2);
    expect(res.failed).toEqual(['missing.pdf']);
    expect(res.zip.type).toBe('application/zip');
    expect(res.zip.size).toBeGreaterThan(0);
    // 每个文件完成都会推进一次进度
    expect(progress.filter((n) => n > 0).length).toBeGreaterThanOrEqual(3);
  });

  it('全部失败时抛错，提示整批失败', async () => {
    const { packFiles } = await import('../lib/attachmentDownload');
    globalThis.fetch = vi.fn(async () => new Response('nope', { status: 500 })) as unknown as typeof fetch;
    await expect(packFiles([{ p: 'a.pdf', url: 'https://x/a.pdf' }])).rejects.toThrow('所有文件都下载失败');
  });
});
