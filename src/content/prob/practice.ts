/**
 * 概率论题库适配层。
 * 原始题目与解析迁移自 KYLeonis/HFUT_Probability_Web，经原作者授权。
 * 仅将题型、标签和 Markdown/LaTeX 转为本站练习组件的数据结构；不改写题目答案。
 */
import source from './questions.json' with { type: 'json' };
import type { CoursePaper, CourseQuestion, CourseQuizKind } from '../course-types';
import type { PracticeTag } from '../practice/types';

interface SourceQuestion {
  id: string;
  paper: string;
  type: 'choice' | 'blank' | 'solution';
  tags: string[];
  content: string;
  options?: string[];
  correctOption?: number;
  answer: string;
}

const destinations: Record<string, readonly [number, string]> = {
  '包含关系': [1, 'sec-1-1'],
  '贝叶斯公式': [1, 'sec-1-5'],
  '边缘分布': [3, 'sec-3-2'],
  '边缘密度': [3, 'sec-3-2'],
  '标准化': [2, 'sec-2-3'],
  '伯努利试验': [1, 'sec-1-6'],
  '参数估计': [6, 'sec-6-4'],
  '超几何分布': [2, 'sec-2-2'],
  '抽样分布': [6, 'sec-6-3'],
  '次序统计量': [6, 'sec-6-2'],
  '大数定律': [5, 'sec-5-2'],
  '德摩根律': [1, 'sec-1-1'],
  '独立性': [1, 'sec-1-6'],
  '对称性': [4, 'sec-4-4'],
  '多元正态分布': [3, 'sec-3-6'],
  '二维连续型': [3, 'sec-3-1'],
  '二维正态分布': [3, 'sec-3-1'],
  '二项分布': [2, 'sec-2-2'],
  '方差': [4, 'sec-4-2'],
  '分布函数': [2, 'sec-2-1'],
  '分布律': [2, 'sec-2-2'],
  '概率': [1, 'sec-1-2'],
  '概率密度': [2, 'sec-2-3'],
  '古典概型': [1, 'sec-1-3'],
  '互斥性': [1, 'sec-1-1'],
  '极大似然估计': [6, 'sec-6-4'],
  '几何概型': [1, 'sec-1-3'],
  '几何级数': [2, 'sec-2-2'],
  '加法公式': [1, 'sec-1-2'],
  '假设检验': [6, 'sec-6-4'],
  '矩估计': [6, 'sec-6-4'],
  '卷积': [3, 'sec-3-5'],
  '均匀分布': [2, 'sec-2-3'],
  '卡方分布': [6, 'sec-6-3'],
  '连续型随机变量': [2, 'sec-2-3'],
  '联合分布': [3, 'sec-3-1'],
  '两类错误': [6, 'sec-6-4'],
  '密度函数': [2, 'sec-2-3'],
  '泊松分布': [2, 'sec-2-2'],
  '期望': [4, 'sec-4-1'],
  '切比雪夫不等式': [5, 'sec-5-1'],
  '区间估计': [6, 'sec-6-4'],
  '全概率公式': [1, 'sec-1-5'],
  '事件运算': [1, 'sec-1-1'],
  '数学期望': [4, 'sec-4-1'],
  '随机变量的函数': [2, 'sec-2-4'],
  '条件分布': [3, 'sec-3-3'],
  '条件概率': [1, 'sec-1-4'],
  '条件密度': [3, 'sec-3-3'],
  '无记忆性': [2, 'sec-2-3'],
  '无偏估计': [6, 'sec-6-4'],
  '无偏性': [6, 'sec-6-4'],
  '显著性水平': [6, 'sec-6-4'],
  '线性组合': [4, 'sec-4-1'],
  '相关系数': [4, 'sec-4-3'],
  '协方差': [4, 'sec-4-3'],
  '协方差矩阵': [3, 'sec-3-6'],
  '性质': [1, 'sec-1-2'],
  '样本分布': [6, 'sec-6-3'],
  '有效性': [6, 'sec-6-4'],
  '正态分布': [2, 'sec-2-3'],
  '指数分布': [2, 'sec-2-3'],
  '中心极限定理': [5, 'sec-5-3'],
  'F 分布': [6, 'sec-6-3'],
  't 分布': [6, 'sec-6-3'],
};

const jointPattern = /联合分布|联合密度|边缘分布|边缘密度|二维|多元|协方差矩阵|\bX\s*,\s*Y\b|\(X\s*,\s*Y\)/i;

function destinationFor(tag: string, question: SourceQuestion): readonly [number, string] {
  const context = question.content + '\n' + question.answer;
  const joint = jointPattern.test(context);
  if (tag === '独立性') return joint ? [3, 'sec-3-4'] : [1, 'sec-1-6'];
  if (['分布函数', '分布律', '概率密度', '密度函数'].includes(tag) && joint) return [3, 'sec-3-1'];
  if (tag === '随机变量的函数' && joint) return [3, 'sec-3-5'];
  if (tag === '正态分布' && joint) return [3, 'sec-3-1'];
  if (tag === '线性组合') {
    if (/中心极限定理|正态近似|标准化后/i.test(context)) return [5, 'sec-5-3'];
    if (joint) return [3, 'sec-3-6'];
  }
  if (tag === '对称性' && /密度|分布函数|随机变量/i.test(context)) return [2, 'sec-2-3'];
  const destination = destinations[tag];
  if (!destination) throw new Error('未配置概率论知识点映射：' + tag);
  return destination;
}

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function protectMath(value: string) {
  const formulas: string[] = [];
  const protectedText = value.replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$\n]+\$/g, (formula) => {
    const index = formulas.push(formula) - 1;
    return '@@PROB_MATH_' + index + '@@';
  });
  return { protectedText, formulas };
}

function escapeMathFormula(formula: string): string {
  return formula
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function restoreMath(value: string, formulas: string[]): string {
  return value.replace(/@@PROB_MATH_(\d+)@@/g, (_match, index: string) =>
    escapeMathFormula(formulas[Number(index)] ?? ''),
  );
}

function toHtml(value: string): string {
  const { protectedText, formulas } = protectMath(value);
  const paragraphs = escapeText(protectedText)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .split(/\n{2,}/)
    .map((paragraph) => '<p>' + paragraph.replace(/\n/g, '<br />') + '</p>')
    .join('');
  return restoreMath(paragraphs, formulas);
}

function toInlineHtml(value: string): string {
  const { protectedText, formulas } = protectMath(value);
  const html = escapeText(protectedText)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />');
  return restoreMath(html, formulas);
}

function splitQuickTip(answer: string): { main: string; tip: string } {
  const match = /\n{2,}秒解大招[｜|]\s*/.exec(answer);
  if (!match || match.index === undefined) return { main: answer, tip: '' };
  return {
    main: answer.slice(0, match.index).trim(),
    tip: answer.slice(match.index + match[0].length).trim(),
  };
}

const kindBySource: Record<SourceQuestion['type'], CourseQuizKind> = {
  choice: 'single',
  blank: 'fill',
  solution: 'essay',
};
const labelBySource: Record<SourceQuestion['type'], string> = {
  choice: '单选题',
  blank: '填空题',
  solution: '解答题',
};

function paperId(title: string): string {
  const years = /(\d{4})-(\d{4})/.exec(title);
  if (years) return 'prob-' + years[1] + '-' + years[2] + '-a';
  const set = /练习集\s*(\d+)/.exec(title);
  if (set) return 'prob-practice-' + set[1].padStart(2, '0');
  throw new Error('无法识别试卷名称：' + title);
}

function makeQuestion(question: SourceQuestion, number: number): CourseQuestion {
  const kind = kindBySource[question.type];
  const split = splitQuickTip(question.answer);
  const base = {
    id: question.id,
    kind,
    label: labelBySource[question.type] + ' ' + number,
    question: toHtml(question.content),
    answer: question.type === 'choice'
      ? String.fromCharCode(65 + (question.correctOption ?? 0))
      : toHtml(split.main),
    explanation: question.type === 'choice' ? toHtml(question.answer) : toHtml(split.tip),
    tags: question.tags.map((tag): PracticeTag => {
      const [deck, sec] = destinationFor(tag, question);
      return { deck, sec, text: tag };
    }),
  };
  if (question.type === 'choice') {
    if (!question.options || question.correctOption === undefined) {
      throw new Error('选择题缺少选项或标准答案：' + question.id);
    }
    return { ...base, kind: 'single', options: question.options.map((option) => toInlineHtml(option.replace(/^\s*[A-FＡ-Ｆ][.、．]\s*/, ''))) };
  }
  if (question.type === 'blank') return { ...base, kind: 'fill', revealOnly: true };
  return { ...base, kind: 'essay' };
}

function sortPaperTitles(titles: string[]): string[] {
  return titles.sort((a, b) => {
    const yearA = Number(/(\d{4})-(\d{4})/.exec(a)?.[1] ?? 0);
    const yearB = Number(/(\d{4})-(\d{4})/.exec(b)?.[1] ?? 0);
    if (yearA && yearB) return yearB - yearA;
    if (yearA) return -1;
    if (yearB) return 1;
    const setA = Number(/练习集\s*(\d+)/.exec(a)?.[1] ?? 0);
    const setB = Number(/练习集\s*(\d+)/.exec(b)?.[1] ?? 0);
    return setA - setB;
  });
}

const sourceQuestions = source as SourceQuestion[];
const paperTitles = sortPaperTitles([...new Set(sourceQuestions.map((question) => question.paper))]);

export const probPapers: CoursePaper[] = paperTitles.map((title) => {
  const original = sourceQuestions.filter((question) => question.paper === title);
  const counters = new Map<SourceQuestion['type'], number>();
  const questions = original.map((question) => {
    const number = (counters.get(question.type) ?? 0) + 1;
    counters.set(question.type, number);
    return makeQuestion(question, number);
  });
  const sectionKinds: readonly SourceQuestion['type'][] = ['choice', 'blank', 'solution'];
  const sectionTitles: Record<SourceQuestion['type'], string> = {
    choice: '选择题',
    blank: '填空题',
    solution: '解答题',
  };
  const sections = sectionKinds
    .flatMap((sourceType) => {
      const ids = original.filter((question) => question.type === sourceType).map((question) => question.id);
      return ids.length ? [{ sourceType, questionIds: ids }] : [];
    })
    .map(({ sourceType, questionIds }, index) => ({
      title: ['一', '二', '三'][index] + '、' + sectionTitles[sourceType],
      questionIds,
    }));
  return {
    id: paperId(title),
    title,
    source: 'KYLeonis/HFUT_Probability_Web · 原题库整理',
    answerSource: '本站整理',
    sections,
    questions,
  };
});
