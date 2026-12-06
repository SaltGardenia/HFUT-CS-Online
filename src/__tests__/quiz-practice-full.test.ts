/**
 * 学习通题库 · 刷题会话与题库速览（2026-12 对齐 HFUT-QuestionBank / Qbank 的功能）：
 * 1) 填空题：多空解析、等价写法、逐空判分（顺序可乱）、逐字提示；
 * 2) 选题：章节 / 题型 / 模式筛选，「未做」以背题账与作答统计判断；
 * 3) 掌握：自动阈值（全局偏好）+ 手动标记（三本账里的 mastered）+ 答错取消；
 * 4) 题卡：单选/判断/多选快捷键、空格看答案、作答后 Enter / 空格下一题；
 * 5) 速览：相似题聚合、乱序固定种子、关键词匹配（题干/选项/答案/题号）。
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { fillHintOf, gradeFill, parseFillAnswer, normalizeFillText } from '../lib/quizFill';
import {
  MASTER_THRESHOLD_DEFAULT,
  arrangeSimilar,
  clampThreshold,
  groupSimilar,
  matchKeyword,
  readMasterThreshold,
  recordAttempt,
  selectQuestions,
  takeCount,
  writeMasterThreshold,
  writeQMark,
  readAttempts,
  type SelectFacts,
} from '../lib/quizPractice';
import { readQMarks } from '../lib/sync/local';
import type { QuizQuestion } from '../content/quizbank/types';

const q = (id: string, over: Partial<QuizQuestion> = {}): QuizQuestion => ({
  id,
  chapter: '第一章',
  kind: 'single',
  question: `${id} 题干（）`,
  options: ['甲', '乙', '丙', '丁'],
  answer: [0],
  explanation: '',
  ...over,
});

const facts = (over: Partial<SelectFacts> = {}): SelectFacts => ({
  fav: new Set(),
  wrong: new Set(),
  mastered: new Set(),
  brushed: new Set(),
  ...over,
});

beforeEach(() => localStorage.clear());

/* ------------------------------------------------ 填空 */
describe('填空解析与判分', () => {
  it('单空多种等价写法（分号 / 全角竖线）', () => {
    expect(parseFillAnswer('人民;中国人民;人民群众', '（）是最高的地位')).toEqual([
      ['人民', '中国人民', '人民群众'],
    ]);
    expect(parseFillAnswer('国际联盟｜国联', '（）成立')).toEqual([['国际联盟', '国联']]);
  });

  it('带「填空N：」标签时分段，段内仍可给等价写法', () => {
    expect(parseFillAnswer('填空1：党的领导/中国共产党；填空2：人民', '（）领导（）')).toEqual([
      ['党的领导', '中国共产党'],
      ['人民'],
    ]);
  });

  it('题干多空且分号段数吻合时按位置拆空', () => {
    expect(parseFillAnswer('思想；政治', '（）与（）')).toEqual([['思想'], ['政治']]);
  });

  it('空白与标点不计：全角、空格、末尾句号都能对上', () => {
    expect(normalizeFillText(' 毛 泽 东。')).toBe(normalizeFillText('毛泽东'));
    expect(gradeFill(['中国共产党领导'], [['党的领导', '中国共产党领导']]).isCorrect).toBe(true);
  });

  it('多空判分：全对才算对，顺序不同也接受', () => {
    const blanks = [['思想'], ['政治']];
    expect(gradeFill(['思想', '政治'], blanks).isCorrect).toBe(true);
    expect(gradeFill(['政治', '思想'], blanks).isCorrect).toBe(true);
    expect(gradeFill(['思想', '思想'], blanks)).toMatchObject({ isCorrect: false, perBlank: [true, false] });
  });

  it('逐字提示按可见字符推进，空字段落跳过空白', () => {
    const blanks = [['实事求是'], ['群众路线']];
    expect(fillHintOf(blanks, 0)).toMatchObject({ hints: ['', ''], hasMore: true });
    expect(fillHintOf(blanks, 2).hints).toEqual(['实事', '']);
    expect(fillHintOf(blanks, 6).hints).toEqual(['实事求是', '群众路线'.slice(0, 2)]);
    expect(fillHintOf(blanks, 99)).toMatchObject({ revealedCount: 8, hasMore: false });
  });
});

/* ------------------------------------------------ 选题 */
describe('选题筛选', () => {
  const bank = [
    q('A1', { chapter: '第一章' }),
    q('A2', { chapter: '第一章', kind: 'multiple', answer: [0, 1] }),
    q('A3', { chapter: '第二章', kind: 'fill', options: [], answer: '甲' }),
    q('A4', { chapter: '第二章', kind: 'judge', options: ['正确', '错误'], answer: [1] }),
  ];
  const cfg = (over = {}) => ({ chapter: 'all', type: 'all' as const, filter: 'all' as const, ...over });

  it('章节 + 题型', () => {
    expect(selectQuestions(bank, cfg({ chapter: '第二章' }), facts()).map((x) => x.id)).toEqual(['A3', 'A4']);
    expect(selectQuestions(bank, cfg({ type: 'fill' }), facts()).map((x) => x.id)).toEqual(['A3']);
  });

  it('未做 = 没进背题账也没作答过', () => {
    const f = facts({ brushed: new Set(['A1']) });
    expect(selectQuestions(bank, cfg({ filter: 'new' }), f).map((x) => x.id)).toEqual(['A2', 'A3', 'A4']);
  });

  it('错题 / 收藏 / 掌握三态', () => {
    const f = facts({ wrong: new Set(['A2']), fav: new Set(['A3']), mastered: new Set(['A4']) });
    expect(selectQuestions(bank, cfg({ filter: 'wrong' }), f).map((x) => x.id)).toEqual(['A2']);
    expect(selectQuestions(bank, cfg({ filter: 'favorite' }), f).map((x) => x.id)).toEqual(['A3']);
    expect(selectQuestions(bank, cfg({ filter: 'mastered' }), f).map((x) => x.id)).toEqual(['A4']);
    expect(selectQuestions(bank, cfg({ filter: 'unmastered' }), f).map((x) => x.id)).toEqual(['A1', 'A2', 'A3']);
  });

  it('错题攻坚 / 收藏夹模式先收窄再叠加筛选', () => {
    const f = facts({ wrong: new Set(['A1', 'A3']) });
    expect(
      selectQuestions(bank, cfg({ filter: 'all' }), f, { mode: 'mistakes' }).map((x) => x.id),
    ).toEqual(['A1', 'A3']);
    expect(
      selectQuestions(bank, cfg({ filter: 'all' }), f, { mode: 'favorites' }).map((x) => x.id),
    ).toEqual([]);
  });

  it('取前 n 题 / 全部', () => {
    expect(takeCount(bank, 10).map((x) => x.id)).toEqual(['A1', 'A2', 'A3', 'A4']);
    expect(takeCount(bank, 'all')).toHaveLength(4);
  });
});

/* ------------------------------------------------ 掌握 */
describe('自动掌握与手动标记', () => {
  it('默认阈值 2：连续答对 2 次自动掌握；答错取消并清零连对', () => {
    expect(readMasterThreshold()).toBe(MASTER_THRESHOLD_DEFAULT);
    expect(recordAttempt('t', 'Q1', true).mastered).toBe(false);
    expect(recordAttempt('t', 'Q1', true).mastered).toBe(true);
    expect(readQMarks('t').mastered.Q1).toMatchObject({ on: true });
    expect(readAttempts('t').Q1).toMatchObject({ n: 2, ok: 2, streak: 2 });

    expect(recordAttempt('t', 'Q1', false)).toMatchObject({ unmastered: true });
    expect(readQMarks('t').mastered.Q1).toMatchObject({ on: false });
    expect(readAttempts('t').Q1).toMatchObject({ n: 3, ok: 2, streak: 0 });
  });

  it('用过逐字提示的答对不计连对', () => {
    recordAttempt('t', 'Q2', true);
    recordAttempt('t', 'Q2', true, { countMastery: false });
    expect(readQMarks('t').mastered.Q2).toBeUndefined();
    expect(readAttempts('t').Q2).toMatchObject({ n: 2, streak: 0 });
  });

  it('自定义阈值收敛到 1–99', () => {
    expect(writeMasterThreshold(0)).toBe(1);
    expect(writeMasterThreshold(7.6)).toBe(8);
    expect(writeMasterThreshold(1000)).toBe(99);
    expect(clampThreshold(Number.NaN)).toBe(MASTER_THRESHOLD_DEFAULT);
  });

  it('手动标记写入同一本 mastered 账', () => {
    writeQMark('t', 'mastered', 'Q3', true);
    expect(readQMarks('t').mastered.Q3?.on).toBe(true);
    // 同态重写不改时间戳
    const t = readQMarks('t').mastered.Q3.t;
    writeQMark('t', 'mastered', 'Q3', true);
    expect(readQMarks('t').mastered.Q3.t).toBe(t);
  });
});

/* ------------------------------------------------ 速览 */
describe('速览排序与搜索', () => {
  it('相似题聚合：题干词组高度重叠的同型题归组，其余保持未归组', () => {
    const rows = [
      q('S1', { question: '遵义会议确立了毛泽东在党内的领导地位，这次会议的意义是（）' }),
      q('S2', { question: '遵义会议确立了毛泽东在党内的领导地位，关于这次会议的说法正确的是（）' }),
      q('S3', { question: '完全无关的一道题：中国特色社会主义最本质的特征（）' }),
    ];
    const grouped = groupSimilar(rows);
    expect(grouped[0].group).toBeGreaterThan(0);
    expect(grouped[1].group).toBe(grouped[0].group);
    expect(grouped[2].group).toBe(0);
    // 排列：组在前，未归组在后，组内顺序不变
    expect(arrangeSimilar(grouped).map((r) => r.item.id)).toEqual(['S1', 'S2', 'S3']);
  });

  it('关键词匹配题干 / 选项 / 答案 / 题号', () => {
    const item = q('K1', { question: '南昌起义发生在（）', options: ['1927年', '1921年'] });
    expect(matchKeyword(item, 12, '南昌')).toBe(true);
    expect(matchKeyword(item, 12, '1921')).toBe(true);
    expect(matchKeyword(item, 12, '12')).toBe(true);
    expect(matchKeyword(item, 12, '0')).toBe(true); // 答案下标 0
    expect(matchKeyword(item, 12, '不存在的词')).toBe(false);
    expect(matchKeyword(item, 12, '')).toBe(true);
  });
});
