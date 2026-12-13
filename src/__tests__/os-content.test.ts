/**
 * 操作系统课程内容完整性测试：
 * 章节结构 / 目录与 section 对齐 / 试卷题库字段与答案格式 / 标签指向真实存在的章内位置 / id 唯一 / 纯文本字段无实体
 */
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import Sections from '../components/Sections';
import PracticeCard from '../components/practice/PracticeCard';
import { parseFillAnswer } from '../lib/quizFill';
import { osChapters, osPapers, osAllQuestions } from '../content/os';

const ENTITY_RE = /&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/;

/** 章节结构契约：8 个章（第 1～7 章 + 大题精讲），各章 section 数 */
const EXPECT_SECTIONS: Record<string, number> = {
  ch1: 8, // 新增独立的本章作业与解析 section
  ch2: 8,
  ch3: 9,
  ch4: 9,
  ch5: 5,
  ch6: 8,
  ch7: 5,
  ch8: 7,
};

/** 试卷题量契约（与原卷题号对齐；多空填空合并为一题；精品课程习题卷已去重） */
const EXPECT_PAPER_COUNT: Record<string, number> = {
  'ac-2022a': 33,
  'b-2022': 45,
  'xc-2022a': 45,
  'b-2021': 33,
  'course-exercise-collection': 75,
};

describe('操作系统课件内容', () => {
  it('共 8 个章（第 1～7 章 + 期末大题精讲），id/no 符合约定', () => {
    expect(osChapters.length).toBe(8);
    osChapters.forEach((c, i) => {
      expect(c.id).toBe(`ch${i + 1}`);
    });
    expect(osChapters[0].no).toBe('第1章');
    expect(osChapters[7].no).toBe('大题精讲');
  });

  it('各章 section 数与契约一致，目录项与 section id 对齐', () => {
    for (const c of osChapters) {
      expect(c.sections.length, c.id).toBe(EXPECT_SECTIONS[c.id]);
      expect(c.toc.length, `${c.id} toc`).toBeGreaterThan(0);
      for (const s of c.sections) {
        expect(s.blocks.length, `${c.id}/${s.id}`).toBeGreaterThan(0);
        // 每个 level 2 目录项都要有对应 section（level 3 目录项对应 html 内 h3）
        const l2 = c.toc.filter((t) => t.level === 2 && t.text === s.heading);
        if (s.heading && c.toc.some((t) => t.text === s.heading)) {
          expect(l2.length, `${c.id}/${s.id} 目录对齐`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('多消费者广播式消费题解保证每个消费者恰好收到每条消息一次', () => {
    const section = osChapters[1].sections.find((s) => s.id === 'sec-ch2-classic');
    const content = JSON.stringify(section);
    expect(content).toContain('items[i]');
    expect(content).toContain('remaining[slot] := M');
    expect(content).toContain('out[i]');
    expect(content).toContain('remaining[slot] = 0');
    expect(content).not.toContain('留给大家课后解决');
  });

  it('过独木桥例题说明共享互斥信号量与双向竞争过程', () => {
    const chapter = osChapters.find((item) => item.id === 'ch2');
    const content = chapter?.sections
      .flatMap((section) => section.blocks.map((block) => block.type === 'html' ? block.html : ''))
      .join('\\n') ?? '';

    expect(content).toContain('过独木桥问题');
    expect(content).toContain('S2N');
    expect(content).toContain('N2S');
    expect(content).toContain('两个方向共同使用同一个互斥信号量');
    expect(content).toContain('1 → 0');
    expect(content).toContain('0 → -1');
    expect(content).toContain('-1 → 0');
    expect(content).toContain('0 → 1');
    expect(content).toContain('互斥不等于公平');
  });

  it('第四章请求分页扩展内容已合并回原知识点位置且不重复', () => {
    const chapter = osChapters.find((item) => item.id === 'ch4');
    const htmlOf = (sectionId: string) => chapter?.sections
      .find((section) => section.id === sectionId)?.blocks
      .map((block) => block.type === 'html' ? block.html : '')
      .join('\\n') ?? '';
    const paging = htmlOf('sec-ch4-paging');
    const demand = htmlOf('sec-ch4-demand');

    const hardwareStart = demand.indexOf('id="sec-ch4-demand-h1"');
    const allocationStart = demand.indexOf('id="sec-ch4-demand-h2"');
    const hardware = demand.slice(hardwareStart, allocationStart);
    expect(hardware).toContain('请求页表项除页号、页框号外');
    expect(paging).toContain('<th>现象</th><th>原因</th><th>处理方式</th>');

    expect((demand.match(/最小物理块个数：为什么与指令结构有关/g) ?? []).length).toBe(1);
    expect(demand).toContain('多字节指令可能恰好跨越页面边界');
    expect(demand).toContain('间接寻址');
    expect(demand).toContain('单字节直接寻址为 <code>1 + 1 = 2</code> 块');
    expect(demand).toContain('多字节间接寻址为 <code>2 + 1 + 1 = 4</code> 块');
    expect((demand.match(/id="sec-ch4-demand-h7"/g) ?? []).length).toBe(1);
    expect((demand.match(/id="sec-ch4-demand-h3"/g) ?? []).length).toBe(1);
    expect((demand.match(/id="sec-ch4-demand-h6"/g) ?? []).length).toBe(1);
    expect((demand.match(/id="sec-ch4-demand-h8"/g) ?? []).length).toBe(1);

    const orderedHeadings = [
      '最小物理块个数：为什么与指令结构有关',
      '工作集、物理块分配与页面抖动',
      '页面策略（何时调入、何处调入）',
      '页面置换算法',
      'OPT、FIFO、LRU、Clock 对比',
      '页面置换完整计算：课件给出的 20 次访问',
      '缺页中断处理流程',
    ];
    const positions = orderedHeadings.map((heading) => demand.indexOf(heading));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(demand).toContain('href="#/os/chapter/ch4?s=sec-ch4-demand-h8"');
    expect(demand).toContain('15 / 20 = 75%');
    expect(demand).toContain('12 / 20 = 60%');
    expect(demand).toContain('9 / 20 = 45%');

    const tocIds = chapter?.toc.map((item) => item.id) ?? [];
    expect(tocIds.indexOf('sec-ch4-demand-h2')).toBeLessThan(tocIds.indexOf('sec-ch4-demand-h7'));
    expect(tocIds.indexOf('sec-ch4-demand-h7')).toBeLessThan(tocIds.indexOf('sec-ch4-demand-h3'));
    expect(tocIds.indexOf('sec-ch4-demand-h8')).toBeLessThan(tocIds.indexOf('sec-ch4-demand-h5'));
  });

  it('纯文本渲染字段（标题 / 目录 / heading）不残留 HTML 实体', () => {
    const plain: string[] = [];
    for (const c of osChapters) {
      plain.push(c.title, c.subtitle);
      for (const t of c.toc) plain.push(t.text);
      for (const s of c.sections) plain.push(s.heading);
    }
    expect(plain.filter((v) => ENTITY_RE.test(v))).toEqual([]);
  });

  it('章节页渲染后的可见文本不出现字面实体（端到端）', () => {
    for (const c of osChapters) {
      const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Sections, { sections: c.sections })));
      const div = document.createElement('div');
      div.innerHTML = html;
      expect(ENTITY_RE.test(div.textContent ?? ''), `${c.id} 渲染文本残留实体`).toBe(false);
    }
  });
});

describe('操作系统试卷题库', () => {
  it('共 5 份试卷，各卷题量与原始卷对齐', () => {
    expect(osPapers.length).toBe(5);
    for (const p of osPapers) {
      expect(p.questions.length, p.id).toBe(EXPECT_PAPER_COUNT[p.id]);
      // 分组清单必须覆盖全部题目且不重复
      const groupIds = p.sections.flatMap((s) => s.questionIds);
      expect(new Set(groupIds).size, `${p.id} 分组`).toBe(groupIds.length);
      expect(groupIds.length, `${p.id} 分组覆盖`).toBe(p.questions.length);
    }
  });

  it('精品课程习题卷已与历年试卷及卷内重复题合并', () => {
    const course = osPapers.find((p) => p.id === 'course-exercise-collection');
    const ids = new Set(course?.questions.map((q) => q.id));
    // 与历年期末卷重复的 5 题，以及本卷内与习题一第 2 题重复的习题二第 7 题。
    for (const id of ['p5-2-s8', 'p5-2-s12', 'p5-2-s14', 'p5-3-s10', 'p5-4-s4', 'p5-2-s7']) {
      expect(ids.has(id), id).toBe(false);
    }
    expect(ids.has('p5-1-s2')).toBe(true);
    expect(course?.questions.length).toBe(75);
  });

  it('原卷中的多空填空题合并为一张题卡，答案按空位顺序分组', () => {
    const cases = [
      { paper: 'b-2022', id: 'p2-f14', answers: [['块号', '磁盘块号'], ['空闲块数', '空闲盘块数']], oldIds: ['p2-f14-1', 'p2-f14-2'] },
      { paper: 'b-2022', id: 'p2-f16', answers: [['通道'], ['输入输出处理机']], oldIds: ['p2-f16-1', 'p2-f16-2'] },
      { paper: 'b-2022', id: 'p2-f17', answers: [['数据块'], ['进程控制块', 'PCB']], oldIds: ['p2-f17-1', 'p2-f17-2'] },
      { paper: 'b-2022', id: 'p2-f20', answers: [['文件'], ['控制'], ['管理']], oldIds: ['p2-f20-1', 'p2-f20-2', 'p2-f20-3'] },
      { paper: 'xc-2022a', id: 'p3-f13', answers: [['通道'], ['输入输出处理机']], oldIds: ['p3-f13-1', 'p3-f13-2'] },
      { paper: 'xc-2022a', id: 'p3-f14', answers: [['设备'], ['特殊事件']], oldIds: ['p3-f14-1', 'p3-f14-2'] },
      { paper: 'xc-2022a', id: 'p3-f15', answers: [['在有限时间内得到所需全部资源', '按某种进程顺序执行并满足各自最大需求'], ['死锁']], oldIds: ['p3-f15-1', 'p3-f15-2'] },
      { paper: 'xc-2022a', id: 'p3-f16', answers: [['磁盘的输入井'], ['磁盘的输出井']], oldIds: ['p3-f16-1', 'p3-f16-2'] },
      { paper: 'xc-2022a', id: 'p3-f17', answers: [['建立文件', '创建文件'], ['关闭文件']], oldIds: ['p3-f17-1', 'p3-f17-2'] },
      { paper: 'xc-2022a', id: 'p3-f18', answers: [['系统进程'], ['用户进程']], oldIds: ['p3-f18-1', 'p3-f18-2'] },
      { paper: 'xc-2022a', id: 'p3-f20', answers: [['信箱说明'], ['信箱体']], oldIds: ['p3-f20-1', 'p3-f20-2'] },
    ];

    for (const item of cases) {
      const paper = osPapers.find((entry) => entry.id === item.paper);
      const question = paper?.questions.find((entry) => entry.id === item.id);
      expect(question, item.id).toBeDefined();
      if (!paper || !question) continue;

      expect(question.kind, item.id).toBe('fill');
      expect(question.question.match(/_{3,}/g) ?? [], item.id).toHaveLength(item.answers.length);
      expect(parseFillAnswer(question.answer, question.question), item.id).toEqual(item.answers);
      for (const oldId of item.oldIds) {
        expect(paper.questions.some((entry) => entry.id === oldId), oldId).toBe(false);
        expect(paper.sections.flatMap((section) => section.questionIds), oldId).not.toContain(oldId);
      }
    }
  });

  it('题目 id 全库唯一；新习题资料卷的编号包含习题组序号', () => {
    const ids = osAllQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of osAllQuestions) {
      expect(q.id, q.id).toMatch(/^p(?:[1-4]-[smjfe]\d+(?:-\d+)?|5-[1-5]-[smjfe]\d+(?:-\d+)?)$/);
    }
  });

  it('字段完整：题干/答案/解析非空，标签 ≥1，选项数合理', () => {
    for (const q of osAllQuestions) {
      expect(q.question.length, q.id).toBeGreaterThan(5);
      expect(q.answer.length, q.id).toBeGreaterThan(0);
      expect(q.explanation.length, q.id).toBeGreaterThan(10);
      expect(q.tags.length, `${q.id} 标签`).toBeGreaterThan(0);
      if (q.kind === 'fill' || q.kind === 'essay') {
        expect(q.options, `${q.id} 不应有选项`).toBeUndefined();
      } else {
        expect((q.options ?? []).length, `${q.id} 选项数`).toBeGreaterThanOrEqual(2);
        if (q.kind === 'judge') {
          expect((q.options ?? []).length).toBe(2);
          expect(q.answer === '对' || q.answer === '错', q.id).toBe(true);
        } else {
          expect((q.options ?? []).length).toBeLessThanOrEqual(6);
          expect(q.answer, q.id).not.toMatch(/&/);
        }
      }
    }
  });

  it('歧义题在答题前有提示并关闭自动判分，确定答案已纠正', () => {
    const byId = (id: string) => osAllQuestions.find((q) => q.id === id);
    const ungradedIds = ['p1-s1', 'p2-s1', 'p4-s10', 'p3-j10', 'p5-1-s2', 'p5-3-s11', 'p5-5-j14'];
    for (const id of ungradedIds) {
      const q = byId(id);
      expect(q, id).toBeDefined();
      expect(q?.ungraded, id).toBe(true);
      expect(q?.notice, id).toBeTruthy();
    }
    expect(byId('p5-4-s11')?.answer).toBe('C');
    expect(byId('p3-s12')?.options?.[1]).toContain('外存区');
    expect(byId('p3-s12')?.answer).toBe('B');
    expect(byId('p1-s1')?.answer).toBe('D'); // 原录入答案保留，但仅供追溯
  });

  it('不计分题在作答前显示歧义提示且不提供自动提交', () => {
    const q = osAllQuestions.find((item) => item.id === 'p1-s1')!;
    const html = renderToStaticMarkup(createElement(
      MemoryRouter,
      null,
      createElement(PracticeCard, {
        quiz: q,
        label: '单选 1',
        questionNotice: q.notice,
        questionNoticeLabel: q.noticeLabel,
        ungraded: q.ungraded,
        onResult: () => undefined,
      }),
    ));
    expect(html).toContain('本题不参与自动判分');
    expect(html).toContain('查看原卷答案（不计分）');
    expect(html).not.toContain('提交答案');
  });

  it('四份历年试卷的解析均包含实质性推理，而非只有一句答案提示', () => {
    const papers = osPapers.filter((paper) => paper.id !== 'course-exercise-collection');
    expect(papers.map((paper) => paper.id).sort()).toEqual(['ac-2022a', 'b-2021', 'b-2022', 'xc-2022a']);
    for (const paper of papers) {
      for (const question of paper.questions) {
        expect(question.explanation.trim().length, `${paper.id}/${question.id}`).toBeGreaterThan(120);
      }
    }
  });

  it('答案格式符合题型约定', () => {
    for (const q of osAllQuestions) {
      if (q.kind === 'single') expect(q.answer, q.id).toMatch(/^[A-F]$/);
      if (q.kind === 'multi') expect(q.answer, q.id).toMatch(/^[A-F](、[A-F])+$/);
      if (q.kind === 'single' || q.kind === 'multi') {
        const n = q.answer.split('、').length;
        expect((q.options ?? []).length, q.id).toBeGreaterThanOrEqual(n);
        const idx = q.answer.length === 1 ? 'ABCDEF'.indexOf(q.answer) : 0;
        expect((q.options ?? []).length, q.id).toBeGreaterThan(idx);
      }
      if (q.kind === 'judge') expect(['对', '错']).toContain(q.answer);
    }
  });

  it('知识点标签指向真实存在的章与 section（点击可跳转）', () => {
    for (const q of osAllQuestions) {
      for (const t of q.tags) {
        expect(t.deck, q.id).toBeGreaterThanOrEqual(1);
        expect(t.deck, q.id).toBeLessThanOrEqual(8);
        const chapter = osChapters[t.deck - 1];
        const hit = chapter.toc.find((e) => e.id === t.sec);
        expect(hit, `${q.id} → ch${t.deck}/${t.sec} 不存在`).toBeDefined();
        expect(t.text.length, q.id).toBeGreaterThan(0);
        expect(ENTITY_RE.test(t.text), `${q.id} 标签文本残留实体`).toBe(false);
      }
    }
  });

  it('知识点覆盖 8 个章（没有落单的章）', () => {
    const covered = new Set(osAllQuestions.flatMap((q) => q.tags.map((t) => t.deck)));
    for (let c = 1; c <= 8; c++) {
      expect(covered.has(c), `ch${c} 无题目覆盖`).toBe(true);
    }
  });

  it('纯文本字段（标签）与判分答案不残留 HTML 实体', () => {
    for (const q of osAllQuestions) {
      for (const t of q.tags) {
        expect(ENTITY_RE.test(t.text), `${q.id} tag`).toBe(false);
      }
    }
  });

  it('扫描转录卷的答案标注为本站整理，Word 原卷标注为原卷附答案', () => {
    const byId = new Map(osPapers.map((p) => [p.id, p]));
    expect(byId.get('ac-2022a')?.answerSource).toBe('本站整理');
    expect(byId.get('b-2021')?.answerSource).toBe('本站整理');
    expect(byId.get('b-2022')?.answerSource).toBe('原卷附答案');
    expect(byId.get('xc-2022a')?.answerSource).toBe('原卷附答案');
    expect(byId.get('course-exercise-collection')?.answerSource).toBe('本站整理');
  });
});
