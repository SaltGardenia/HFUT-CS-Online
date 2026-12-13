import { describe, expect, it } from 'vitest';
import { osChapters, osHistoricalPapers, OS_KIND_LABEL } from '../content/os';
import type { OsPaper, OsQuestion, OsChapter, OsTag, OsQuizKind } from '../content/os';
import {
  buildOsExamHeat,
  injectOsExamHeatHtml,
  osExamHeatKey,
} from '../lib/os-exam-heat';

describe('操作系统历年考试考频', () => {
  const heat = buildOsExamHeat(osHistoricalPapers, osChapters, OS_KIND_LABEL);

  it('只纳入正式历年考试卷，不把课程习题汇编混入分母', () => {
    expect(osHistoricalPapers).toHaveLength(4);
    expect(heat.totalPapers).toBe(4);
    expect(heat.totalQuestions).toBe(156);
    expect(osHistoricalPapers.some((paper) => paper.id === 'course-exercise-collection')).toBe(false);
  });

  it('按具体知识点锚点统计覆盖试卷数与题目数', () => {
    expect(heat.byAnchor.get(osExamHeatKey(2, 'sec-ch2-concept-h4'))).toMatchObject({
      examCount: 4,
      questionCount: 8,
      totalPapers: 4,
      coveragePercent: 100,
      level: 'high',
    });
    expect(heat.byAnchor.get(osExamHeatKey(5, 'sec-ch5-iosys-h1'))).toMatchObject({
      examCount: 2,
      questionCount: 7,
      totalPapers: 4,
      coveragePercent: 50,
      level: 'medium',
    });
  });

  it('本节聚合会对同一道题跨多个小知识点去重', () => {
    const tag = (sec: string, text: string): OsTag => ({ deck: 1, sec, text });
    const question = (
      id: string,
      kind: OsQuizKind,
      tags: OsTag[],
    ): OsQuestion => ({
      id,
      kind,
      question: '测试题干',
      answer: 'A',
      explanation: '测试解析',
      tags,
    });
    const paper = (id: string, title: string, questions: OsQuestion[]): OsPaper => ({
      id,
      title,
      source: '测试资料',
      answerSource: '本站整理',
      sections: [],
      questions,
    });
    const chapter = {
      id: 'ch1',
      no: '第1章',
      title: '测试章节',
      subtitle: '',
      lede: '',
      toc: [
        { id: 'sec-one', text: '第一节', level: 2 as const },
        { id: 'sub-one', text: '子知识点一', level: 3 as const },
        { id: 'sub-two', text: '子知识点二', level: 3 as const },
      ],
      sections: [{ id: 'sec-one', heading: '第一节', blocks: [] }],
    } as OsChapter;

    const fixtureHeat = buildOsExamHeat(
      [
        paper('a', '2024 年 · 试卷 A', [
          question('p1-s1', 'single', [tag('sub-one', '子知识点一'), tag('sec-one', '第一节')]),
        ]),
        paper('b', '2023 年 · 试卷 B', [
          question('p2-e1', 'essay', [tag('sub-two', '子知识点二')]),
        ]),
      ],
      [chapter],
      OS_KIND_LABEL,
    );

    expect(fixtureHeat.byAnchor.get(osExamHeatKey(1, 'sub-one'))?.questionCount).toBe(1);
    expect(fixtureHeat.bySection.get(osExamHeatKey(1, 'sec-one'))).toMatchObject({
      examCount: 2,
      questionCount: 2,
    });
  });

  it('知识点考频展开后可跳转到对应试卷的具体题目', () => {
    const html = '<h3 id="sec-ch2-concept-h4">进程的特征与状态</h3><p>正文</p>';
    const result = injectOsExamHeatHtml(
      html,
      2,
      'sec-ch2-concept',
      heat,
      false,
      OS_KIND_LABEL,
    );
    expect(result).toContain('知识点考频');
    expect(result).toContain('4/4 份试卷');
    expect(result).toContain('href="#/os/practice/');
    expect(result).toContain('?s=p');
  });

  it('本节考频会汇总本节及下属小知识点', () => {
    const chapter = osChapters.find((item) => item.id === 'ch2')!;
    let sectionId = '';
    for (const entry of chapter.toc) {
      if (entry.level === 2) sectionId = entry.id;
      if (entry.id === 'sec-ch2-concept-h4') break;
    }
    const result = injectOsExamHeatHtml(
      '<p>正文</p>',
      2,
      sectionId,
      heat,
      true,
      OS_KIND_LABEL,
    );
    expect(result).toContain('本节考频');
    expect(result).toContain('4 份试卷');
  });
});
