/**
 * 答题页左侧热力图的分块。
 *
 * 右侧按原卷大题顺序渲染，所以左侧也按**原卷大题**分块，两边逐块一一对应。
 * 早先左侧按固定题型顺序（单选/多选/判断/填空/解答）分，原卷顺序一变就错位；
 * 而且像线代「一、填空与选择」这种一个大题混了多种题型的，按题型拆开根本对不上。
 */

/** 左侧一个分块：对应原卷的一个大题 */
export interface HeatBlock<T> {
  /** 稳定 key：大题序号 + 标题，大题标题重复时也不会冲突 */
  key: string;
  /** 分块标题：优先题型名，混合题型时退回大题标题 */
  label: string;
  /** 该大题下的题目（按原卷顺序） */
  questions: T[];
  /** 悬停提示用的完整大题名 */
  tip: string;
}

/**
 * 把原卷大题映射成左侧分块。
 *
 * @param sections 原卷大题
 * @param questionOf 题目 id → 题目对象
 * @param labelOf 题型 → 分块短名（如「单选」）
 * @param kindOf 题目 → 题型
 */
export function buildHeatBlocks<T>(
  sections: { title: string; questionIds: string[] }[],
  questionOf: (qid: string) => T | undefined,
  kindOf: (q: T) => string,
  labelOf: (kind: string) => string,
): HeatBlock<T>[] {
  const blocks = sections
    .map((sec, i) => {
      const questions = sec.questionIds
        .map((qid) => questionOf(qid))
        .filter((q): q is T => q !== undefined);
      const kinds = new Set(questions.map(kindOf));
      // 单一题型用题型短名（和右侧分组徽章一致），混合题型退回大题标题
      const label = kinds.size === 1 ? labelOf([...kinds][0]) : stripLeadingNumber(sec.title);
      return { key: `${i}-${sec.title}`, label, questions, tip: sec.title };
    })
    .filter((b) => b.questions.length > 0);

  // 同一个题型可能出现多个大题（如「四、简答题」「五、计算/算法题」「六、问答题」都是解答），
  // 这时给每一块补上大题短名，否则左侧会出现三块一模一样的「解答」
  const times = new Map<string, number>();
  for (const b of blocks) times.set(b.label, (times.get(b.label) ?? 0) + 1);
  return blocks.map((b) =>
    (times.get(b.label) ?? 0) > 1 ? { ...b, label: stripLeadingNumber(b.tip) } : b,
  );
}

/** 「一、填空题（10 分）」→「填空题」，去掉中文序数与分数说明，给混合题型当短名用 */
export function stripLeadingNumber(title: string): string {
  return title.replace(/^[一二三四五六七八九十百]+\s*[、．.]\s*/, '').replace(/（[^）]*）\s*$/, '').trim() || title;
}

/** 分块内的作答统计 */
export function blockStats<T>(questions: T[], resultOf: (q: T) => unknown): { done: number; total: number } {
  return { done: questions.filter((q) => Boolean(resultOf(q))).length, total: questions.length };
}
