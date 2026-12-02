import { describe, expect, it } from 'vitest';
import katex from 'katex';
import sourceQuestions from '../content/prob/questions.json';
import { chapters } from '../content/prob/formulas';
import { probPapers } from '../content/prob/practice';
import { probConfig } from '../content/prob/config';
import { escapeMathHtml } from '../components/practice/MathContent';
import { htmlToMarkdown, toMarkdown } from '../components/practice/PracticeExportActions';

const mathPattern = /\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|(?<!\\)\$(?!\$)[^$\n]+(?<!\\)\$/g;

function extractMath(value: string): string[] {
  return [...value.matchAll(mathPattern)].map((match) =>
    match.slice(1).find((part) => part !== undefined) ?? '',
  );
}

function htmlText(value: string): string {
  return new DOMParser().parseFromString(value, 'text/html').body.textContent ?? '';
}

function renderAll(formulas: string[], label: string): void {
  for (const formula of formulas) {
    expect(
      () => katex.renderToString(formula, { throwOnError: true, strict: 'ignore' }),
      label + ' / ' + formula,
    ).not.toThrow();
  }
}

describe('probability question bank migration and exports', () => {
  it('keeps all ten exam papers and eight practice sets', () => {
    expect(probPapers).toHaveLength(18);
    expect(probPapers.filter((paper) => paper.title.includes('学期 A 卷'))).toHaveLength(10);
    expect(probPapers.filter((paper) => paper.title.startsWith('练习集'))).toHaveLength(8);
    expect(probPapers.reduce((total, paper) => total + paper.questions.length, 0)).toBe(181);
  });

  it('keeps unique IDs, valid section references, and mapped knowledge tags', () => {
    const ids = probPapers.flatMap((paper) => paper.questions.map((question) => question.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const paper of probPapers) {
      const questionIds = new Set(paper.questions.map((question) => question.id));
      for (const section of paper.sections) {
        for (const id of section.questionIds) expect(questionIds.has(id)).toBe(true);
      }
      for (const question of paper.questions) {
        expect(question.tags.length).toBeGreaterThan(0);
        for (const tag of question.tags) {
          expect(tag.deck).toBeGreaterThanOrEqual(1);
          expect(tag.deck).toBeLessThanOrEqual(6);
          expect(tag.sec).toMatch(/^sec-[1-6]-/);
          expect(probConfig.tagSections[tag.deck]?.[tag.sec]).toBeDefined();
        }
      }
    }
  });

  it('escapes formula markup idempotently while preserving the exact LaTeX text', () => {
    const raw = '<p>分段函数：$f(x)=\\begin{cases}x,&0<x<2\\\\1,&x>2\\end{cases}$</p>';
    const safe = escapeMathHtml(raw);
    expect(safe).toContain('&lt;');
    expect(safe).toContain('&gt;');
    expect(escapeMathHtml(safe)).toBe(safe);
    const parsed = htmlText(safe);
    expect(parsed).toContain('0<x<2');
    expect(parsed).toContain('x>2');
    renderAll(extractMath(parsed), 'HTML 转义后公式');
  });

  it('preserves every source formula as a real DOM text node and parses with KaTeX', () => {
    const sourceById = new Map(sourceQuestions.map((question) => [question.id, question]));
    const migrated = probPapers.flatMap((paper) => paper.questions);

    for (const question of migrated) {
      const source = sourceById.get(question.id);
      expect(source, question.id).toBeDefined();
      const sourceMath = extractMath([
        source!.content,
        ...(source!.options ?? []),
        source!.answer,
      ].join('\n'));
      const migratedMath = extractMath([
        htmlText(question.question),
        ...(question.options ?? []).map(htmlText),
        htmlText(question.answer),
        htmlText(question.explanation),
      ].join('\n'));

      expect(migratedMath, '公式迁移：' + question.id).toEqual(sourceMath);
      renderAll(migratedMath, '题目公式：' + question.id);
    }

    expect(chapters).toHaveLength(8);
    for (const chapter of chapters) {
      expect(chapter.pages.length, chapter.title).toBeGreaterThan(0);
      for (const page of chapter.pages) {
        const sourceMath = extractMath(page);
        const safeMath = extractMath(htmlText(escapeMathHtml(page)));
        expect(safeMath, '公式手册公式：' + chapter.title).toEqual(sourceMath);
        renderAll(safeMath, '公式手册：' + chapter.title);
      }
    }
  });

  it('exports all question formulas to Markdown without losing comparison signs or alignment marks', () => {
    const items = probPapers.flatMap((paper) => paper.questions.map((quiz) => ({
      quiz,
      paper: paper.title,
      label: quiz.label,
    })));
    const markdown = toMarkdown(items, '概率论与数理统计 · 全部题目');
    const sourceById = new Map(sourceQuestions.map((question) => [question.id, question]));
    const markdownSections = markdown.split(/(?=^## 第 \d+ 题$)/m).slice(1);
    const markdownMath = extractMath(markdown);

    expect(markdownSections).toHaveLength(181);
    expect((markdown.match(/^## 第 \d+ 题$/gm) ?? []).length).toBe(181);
    markdownSections.forEach((section, index) => {
      const source = sourceById.get(items[index].quiz.id);
      expect(source, items[index].quiz.id).toBeDefined();
      const expected = extractMath([
        source!.content,
        ...(source!.options ?? []),
        source!.answer,
      ].join('\n'));
      expect(extractMath(section), 'Markdown 题目公式：' + items[index].quiz.id).toEqual(expected);
    });
    renderAll(markdownMath, 'Markdown 公式');
    expect(markdown).toContain('0<x<2');
    expect(markdown).toContain('\\begin{cases}');
  });

  it('converts HTML tables, images, links, and line breaks into Markdown', () => {
    const markdown = htmlToMarkdown(
      '<p>密度 $f(x)$<br>下一行</p><table><tr><th>变量</th><th>概率</th></tr><tr><td>$X$</td><td>$P(X)$</td></tr></table><p><a href="https://example.com">资料</a> <img src="figure.png" alt="示意图"></p>',
    );
    expect(markdown).toContain('密度 $f(x)$\n下一行');
    expect(markdown).toContain('| 变量 | 概率 |');
    expect(markdown).toContain('| --- | --- |');
    expect(markdown).toContain('| $X$ | $P(X)$ |');
    expect(markdown).toContain('[资料](https://example.com)');
    expect(markdown).toContain('![示意图](figure.png)');
  });

  it('keeps source answers and presents blank questions as reveal-only', () => {
    const questions = probPapers.flatMap((paper) => paper.questions);
    expect(questions.some((question) => question.kind === 'single')).toBe(true);
    expect(questions.some((question) => question.kind === 'fill' && question.revealOnly)).toBe(true);
    expect(questions.some((question) => question.kind === 'essay')).toBe(true);
    for (const question of questions.filter((item) => item.kind === 'single')) {
      expect(question.options?.every((option) => !/^\s*[A-FＡ-Ｆ][.、．]\s*/.test(option))).toBe(true);
    }
  });
});
