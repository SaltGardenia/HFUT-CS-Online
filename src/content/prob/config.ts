import type { CourseConfig } from '../course-types';
import { probDecks } from './index';
import { probPapers } from './practice';

export const probConfig: CourseConfig = {
  name: '概率论与数理统计',
  base: '/prob',
  deckKey: 'prob',
  tip: '概率论与数理统计 · 随机事件 / 随机变量 / 数字特征 / 数理统计',
  source: '六章课件精讲 · 10 套历年试卷 + 8 组练习，共 181 题 · 公式手册',
  chapters: probDecks,
  papers: probPapers,
  storeKey: 'prob-practice-progress-v1',
  kindLabel: { single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', essay: '解答题' },
  mathRendering: true,
  privateNotes: true,
  practiceResources: [
    { title: '公式手册', description: '八个专题的核心公式、常见分布与抽样分布速查', to: '/prob/practice/formulas' },
  ],
  tagSections: {
    1: { 'sec-1-1': '样本空间与事件', 'sec-1-2': '概率定义', 'sec-1-3': '古典与几何概型', 'sec-1-4': '条件概率', 'sec-1-5': '全概率与贝叶斯', 'sec-1-6': '独立性' },
    2: { 'sec-2-1': '分布函数', 'sec-2-2': '离散型', 'sec-2-3': '连续型', 'sec-2-4': '随机变量函数' },
    3: { 'sec-3-1': '联合分布', 'sec-3-2': '边缘分布', 'sec-3-3': '条件分布', 'sec-3-4': '独立性', 'sec-3-5': '二维函数分布', 'sec-3-6': 'n 维' },
    4: { 'sec-4-1': '期望', 'sec-4-2': '方差', 'sec-4-3': '协方差', 'sec-4-4': '矩' },
    5: { 'sec-5-1': '切比雪夫不等式', 'sec-5-2': '大数定律', 'sec-5-3': '中心极限定理' },
    6: { 'sec-6-1': '总体与样本', 'sec-6-2': '统计量', 'sec-6-3': '抽样分布', 'sec-6-4': '参数估计' },
  },
  lede:
    '概率论与数理统计研究随机现象的统计规律。课件覆盖随机事件及其概率、一维 / 二维随机变量及其分布、数字特征、大数定律与中心极限定理、数理统计基础。在线练习收录 10 套历年第一学期 A 卷与 8 组练习，共 181 题，保留原题答案、解题步骤和「秒解大招」，并提供涵盖八个专题的公式手册。',
  introCards: [
    { title: '课程定位', body: '数学公共基础课，为机器学习、数据分析、信号处理等提供随机建模与统计推断工具。' },
    { title: '六章主线', body: '随机事件 → 一维随机变量 → 二维随机变量 → 数字特征 → 极限定理 → 数理统计。' },
    { title: '先修知识', body: '高等数学（积分、级数）、线性代数（矩阵）；组合计数对古典概型很重要。' },
    { title: '资料构成', body: '课件 18 份（新版专题 PPTX + 旧版 PPT 全套）；在线题库含 10 套历年 A 卷与 8 组练习，共 181 题，附答案解析和公式手册。' },
  ],
  chapterBlurbs: {
    deck1: '样本空间 · 概率公理 · 古典 / 几何概型 · 条件概率 · 全概率与贝叶斯 · 独立性',
    deck2: '分布函数 · 离散 / 连续型 · 常见分布 · 随机变量函数的分布',
    deck3: '联合 / 边缘 / 条件分布 · 独立性 · 和的分布 · n 维随机变量',
    deck4: '期望 · 方差 · 协方差与相关系数 · 矩 · 常见分布汇总',
    deck5: '切比雪夫不等式 · 大数定律 · 中心极限定理',
    deck6: '总体与样本 · 统计量 · χ² / t / F 分布 · 参数估计',
  },
  suggestions: ['条件概率', '贝叶斯', '正态分布', '方差', '中心极限定理'],
};
