/**
 * 学习通题库 · 填空作答工具（对齐 Qbank 的多空填空 / 等价写法 / 逐字提示）。
 *
 * 题库里的填空答案有两种写法：
 *   - 单空等价写法：「人民;中国人民;人民群众」—— 任写一种即对；
 *   - 多空：「填空1：党的领导；填空2：人民」或按题干空数用「；」分段 —— 每空单独判。
 * 题干里的空用「（）」「( )」「____」「[填空N]」标出。
 */

/** 题干里能识别出的空位总数（首页速览里按题号展示时用） */
const BLANK_IN_QUESTION = /\[\s*填空\s*\d+\s*\]|[（(]\s*[)）]|_{3,}/g;

export const blankCountOf = (question: string): number => (question.match(BLANK_IN_QUESTION) || []).length;

const LABEL = /填空\s*\d+\s*[：:]/;

/**
 * 把答案拆成「每个空一组可接受写法」。
 * 带「填空N：」标签时，标签切段，段内「/ | ；」都是等价写法；
 * 不带标签时：题干多个空且分号段数正好吻合 → 按位置分段，否则整体视为一个空、
 * 「/ | ; ；」都算等价写法（与原题库的既有约定一致）。
 */
export function parseFillAnswer(answer: unknown, question = ''): string[][] {
  const s = String(answer ?? '').trim();
  if (!s) return [['']];
  // 只有分隔符没有内容（如「;；」）：没有可接受的写法
  if (!s.replace(/[/｜|；;\s]/g, '')) return [];
  const blanks = blankCountOf(question);
  const hasLabels = LABEL.test(s);
  let parts: string[];
  if (hasLabels) {
    parts = s
      .split(LABEL)
      .map((p) => p.replace(/[；;]+$/, '').trim())
      .filter(Boolean);
  } else {
    const semi = s
      .split(/[；;]/)
      .map((p) => p.trim())
      .filter(Boolean);
    parts = blanks > 1 && semi.length === blanks ? semi : [s];
  }
  // 带标签时允许「；」再分等价写法；不带标签的多空分段时「；」已被用掉，不能再当等价写法
  const alt = hasLabels || parts.length === 1 ? /[/｜|；;]/ : /[/｜|]/;
  const out = parts
    .map((p) =>
      p
        .split(alt)
        .map((a) => a.trim())
        .filter(Boolean),
    )
    .filter((arr) => arr.length > 0);
  return out.length ? out : [['']];
}

/** 判分用的归一化：全角转半角、去音标、去首 the、去空白与标点 */
export const normalizeFillText = (str: unknown): string =>
  String(str ?? '')
    .normalize('NFKC')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^the\s+/, '')
    .replace(/[\s.,;:!?'"“”‘’()（）《》<>[\]{}、。，；：！？·\-—_]/g, '');

const blankCorrect = (input: string, accepted: readonly string[]): boolean => {
  const norm = normalizeFillText(input);
  if (!norm) return false;
  return accepted.some((a) => {
    const n = normalizeFillText(a);
    return Boolean(n) && n === norm;
  });
};

export interface FillGrade {
  isCorrect: boolean;
  perBlank: boolean[];
}

/** 逐空判分；多空时额外允许「答对了全部空但顺序不同」 */
export function gradeFill(inputs: readonly string[], blanks: readonly (readonly string[])[]): FillGrade {
  const safe = blanks.length ? blanks : [['']];
  const vals = safe.map((_, i) => inputs[i] ?? '');
  const perBlank = safe.map((accepted, i) => blankCorrect(vals[i], accepted));
  if (perBlank.every(Boolean)) return { isCorrect: true, perBlank };
  if (safe.length >= 2) {
    const used = new Array<boolean>(safe.length).fill(false);
    let ok = true;
    for (const v of vals) {
      const hit = safe.findIndex((accepted, j) => !used[j] && blankCorrect(v, accepted));
      if (hit === -1) {
        ok = false;
        break;
      }
      used[hit] = true;
    }
    if (ok) return { isCorrect: true, perBlank: safe.map(() => true) };
  }
  return { isCorrect: false, perBlank };
}

/** 用户输入是否与某空等价（展示逐空对错用） */
export const isBlankCorrect = blankCorrect;

export interface FillHint {
  /** 每空依次揭示的字符（不揭示空白符） */
  hints: string[];
  revealedCount: number;
  totalChars: number;
  hasMore: boolean;
}

/** 逐字提示：第 n 次点击显示前 n 个可见字符（跨空连续计数） */
export function fillHintOf(blanks: readonly (readonly string[])[], count: number): FillHint {
  const targets = blanks.map((accepted) => String(accepted?.[0] ?? '').trim());
  const totalChars = targets.reduce((sum, text) => sum + Array.from(text).filter((ch) => !/\s/.test(ch)).length, 0);
  const revealedCount = Math.max(0, Math.min(count, totalChars));
  let left = revealedCount;
  const hints = targets.map((text) => {
    if (left <= 0 || !text) return '';
    const chars = Array.from(text);
    let seen = 0;
    let end = 0;
    for (let i = 0; i < chars.length; i += 1) {
      if (/\s/.test(chars[i])) continue;
      seen += 1;
      end = i + 1;
      if (seen >= left) break;
    }
    left -= seen;
    return chars.slice(0, end).join('');
  });
  return { hints, revealedCount, totalChars, hasMore: revealedCount < totalChars };
}
