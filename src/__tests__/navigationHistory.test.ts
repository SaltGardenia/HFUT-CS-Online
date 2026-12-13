// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  canGoBack,
  describeHistoryPath,
  previousHistoryIs,
  previousHistoryPath,
  recentHistoryEntries,
  recordHistoryEntry,
  refreshHistoryTitles,
  resetHistoryPathMemory,
  setHistoryEntryTitle,
} from '../lib/navigationHistory';

/** 造一条浏览器历史状态：react-router 把条目序号写在 history.state.idx */
function setHistoryIndex(idx: number | null) {
  window.history.replaceState(idx === null ? null : { ...window.history.state, idx }, '');
}

const at = (pathname: string, search = '', hash = '') => ({ pathname, search, hash });

beforeEach(() => {
  resetHistoryPathMemory();
  setHistoryIndex(0);
});

afterEach(() => {
  resetHistoryPathMemory();
});

describe('历史后退的可用状态', () => {
  it('首个条目不能后退，序号大于 0 才可后退', () => {
    setHistoryIndex(0);
    expect(canGoBack(window.history.state)).toBe(false);
    setHistoryIndex(3);
    expect(canGoBack(window.history.state)).toBe(true);
  });

  it('没有 state 或 state 里没有序号时视为不可后退', () => {
    expect(canGoBack(null)).toBe(false);
    expect(canGoBack({})).toBe(false);
    expect(canGoBack({ idx: '2' })).toBe(false);
  });
});

describe('历史路径记忆', () => {
  it('按序号记住上一条的完整路径', () => {
    setHistoryIndex(0);
    recordHistoryEntry(at('/'));
    setHistoryIndex(1);
    recordHistoryEntry(at('/net', '?s=sec-1', '#tp'));
    setHistoryIndex(2);
    recordHistoryEntry(at('/net/deck/ch1'));
    expect(previousHistoryPath()).toBe('/net?s=sec-1#tp');
  });

  it('首个条目没有上一条', () => {
    setHistoryIndex(0);
    recordHistoryEntry(at('/'));
    expect(previousHistoryPath()).toBeNull();
  });

  it('上一条是不是这一页只比路径，不比查询串与锚点', () => {
    setHistoryIndex(0);
    recordHistoryEntry(at('/net', '?s=sec-1'));
    setHistoryIndex(1);
    recordHistoryEntry(at('/net/deck/ch1'));
    expect(previousHistoryIs('/net')).toBe(true);
    expect(previousHistoryIs('/net/deck/ch1')).toBe(false);
  });

  it('记不起上一条时不会误判成「上一步就是父页面」', () => {
    setHistoryIndex(5);
    expect(previousHistoryIs('/net')).toBe(false);
  });

  it('新开条目后续走前进历史时，旧记录的序号不会残留成上一条', () => {
    setHistoryIndex(0);
    recordHistoryEntry(at('/'));
    setHistoryIndex(1);
    recordHistoryEntry(at('/net/deck/ch1'));
    // 从第 1 条再点链接进入：第 2 条是「新的」上一条
    setHistoryIndex(2);
    recordHistoryEntry(at('/net/deck/ch2'));
    expect(previousHistoryPath()).toBe('/net/deck/ch1');
  });
});

describe('后退键长按的最近记录', () => {
  it('从试卷题目跳转知识点时，更新上一条历史记录的来源题号', () => {
    setHistoryIndex(0);
    recordHistoryEntry({
      ...at('/os/practice/ac2022'),
      state: '操作系统 · 2022-2023 学年第一学期 · 试卷 A',
    });

    setHistoryEntryTitle('操作系统 · 2022-2023 学年第一学期 · 试卷 A · 单选第 5 题');

    setHistoryIndex(1);
    recordHistoryEntry(at('/os/chapter/ch3'));
    expect(recentHistoryEntries()[0]).toMatchObject({
      idx: 0,
      path: '/os/practice/ac2022',
      title: '操作系统 · 2022-2023 学年第一学期 · 试卷 A · 单选第 5 题',
    });
  });

  it('没上报标题的页面按路径推出可读标题，不显示裸路径', () => {
    // 只有部分课程接了 useReportHistoryTitle；软件工程这类页面此前标题为空，
    // 「最近查看」里就显示成 /se/practice 这样的裸路径
    setHistoryIndex(0);
    recordHistoryEntry(at('/se'));
    setHistoryIndex(1);
    recordHistoryEntry(at('/se/practice'));
    setHistoryIndex(2);
    recordHistoryEntry(at('/se/practice/se-2019a'));
    setHistoryIndex(3);

    const entries = recentHistoryEntries();
    expect(entries[0].title).toBe('软件工程 · 在线练习 · 试卷');
    expect(entries[1].title).toBe('软件工程 · 在线练习首页');
    expect(entries[2].title).toBe('软件工程 · 总目录');
  });

  it('上报过标题的页面仍以页面标题为准', () => {
    setHistoryIndex(0);
    recordHistoryEntry({ ...at('/se/practice/se-2019a'), state: '软件工程 · 2018-2019 学年 A 卷' });
    setHistoryIndex(1);
    expect(recentHistoryEntries()[0].title).toBe('软件工程 · 2018-2019 学年 A 卷');
  });

  it('由近及远列出已访问的页面，带标题；最多 3 条', () => {
    for (let i = 0; i <= 10; i += 1) {
      setHistoryIndex(i);
      recordHistoryEntry({ ...at(i === 0 ? '/' : `/os/chapter/ch${i}`), state: `标题 ${i}` });
    }
    setHistoryIndex(10);
    const entries = recentHistoryEntries();
    expect(entries).toHaveLength(3);
    expect(entries[0]).toMatchObject({ idx: 9, path: '/os/chapter/ch9', title: '标题 9' });
    expect(entries[2].idx).toBe(7);
  });

  it('按课程目录修复旧版本保存的 ch2 和作业题标题', () => {
    setHistoryIndex(0);
    recordHistoryEntry({ ...at('/net/deck/ch2'), state: '计算机网络 · ch2' });
    setHistoryIndex(1);
    recordHistoryEntry({ ...at('/net/deck/ch2', '?s=sec-ch2-hw-6'), state: '计算机网络 · ch2' });
    setHistoryIndex(2);

    refreshHistoryTitles((path) => {
      if (path === '/net/deck/ch2') return '计算机网络 · 计算机网络体系结构';
      if (path === '/net/deck/ch2?s=sec-ch2-hw-6') {
        return '计算机网络 · 计算机网络体系结构 · 2. 计算机网络体系结构 - 实体、协议、服务和 SAP · 作业第 6 题';
      }
      return null;
    });

    expect(recentHistoryEntries()).toEqual([
      { idx: 1, path: '/net/deck/ch2?s=sec-ch2-hw-6', title: '计算机网络 · 计算机网络体系结构 · 2. 计算机网络体系结构 - 实体、协议、服务和 SAP · 作业第 6 题' },
      { idx: 0, path: '/net/deck/ch2', title: '计算机网络 · 计算机网络体系结构' },
    ]);
  });
  it('退回历史后前进分支作废，最近记录只留当前条目之前的页', () => {
    for (const [i, path] of [[0, '/'], [1, '/net'], [2, '/net/deck/ch1']] as const) {
      setHistoryIndex(i);
      recordHistoryEntry({ ...at(path), state: path });
    }
    setHistoryIndex(1);
    recordHistoryEntry({ ...at('/net'), state: '/net' });
    setHistoryIndex(1);
    expect(recentHistoryEntries().map((e) => e.path)).toEqual(['/']);
  });
});

describe('历史记录里的页面标题', () => {
  const page = (html: string) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div;
  };

  it('课程章节页取主标题，拼上课程名', () => {
    expect(describeHistoryPath('/os/chapter/ch5', page('<h1>设备管理</h1>'))).toBe('操作系统 · 设备管理');
  });

  it('章节页的知识点和作业题锚点显示各自标题，而不是只显示章节大标题', () => {
    const chapterPage = page(`
      <h1>概论</h1>
      <h2 id="sec-ch1-performance">
        <span class="h2-no">1.</span>
        <span class="h2-title">时延：四种时延及其区别</span>
      </h2>
      <h3 id="sec-ch1-hw-7">
        <span class="pq-kind">简答 7</span>
        <span>从差错控制、时延和资源共享 3 个方面分析分组交换。</span>
      </h3>
    `);

    expect(describeHistoryPath('/net/deck/ch1?s=sec-ch1-performance', chapterPage))
      .toBe('计算机网络 · 概论 · 1. 时延：四种时延及其区别');
    expect(describeHistoryPath('/net/deck/ch1?s=sec-ch1-hw-7', chapterPage))
      .toBe('计算机网络 · 概论 · 简答第 7 题 · 从差错控制、时延和资源共享 3 个方面分析分组交换。');
    expect(describeHistoryPath('/os/chapter/ch3?s=sec-os-ch3-device', page(
      '<h1>设备管理</h1><h2 id="sec-os-ch3-device"><span class="h2-title">设备分配</span></h2>',
    ))).toBe('操作系统 · 设备管理 · 设备分配');
  });

  it('章节历史标题按大标题 - 小标题显示，作业题同时保留关联知识点', () => {
    const chapterPage = page(`
      <div data-history-title="计算机网络体系结构">
        <h1>计算机网络体系结构</h1>
        <section>
          <h2 id="sec-ch2-arch">
            <span class="h2-no">2.</span>
            <span class="h2-title">计算机网络体系结构</span>
          </h2>
          <h3 id="sec-ch2-arch-h2">实体、协议、服务和 SAP</h3>
          <div class="practice-q">
            <h3 id="sec-ch2-hw-6">
              <span class="pq-kind">简答 6</span>
              协议与服务有何区别？有何关系？
            </h3>
            <div class="pq-tags">
              <button class="ptag" data-section-id="sec-ch2-arch-h2">实体、协议、服务和 SAP</button>
            </div>
          </div>
        </section>
      </div>
    `);

    expect(describeHistoryPath('/net/deck/ch2', chapterPage))
      .toBe('计算机网络 · 计算机网络体系结构');
    expect(describeHistoryPath('/net/deck/ch2?s=sec-ch2-arch-h2', chapterPage))
      .toBe('计算机网络 · 计算机网络体系结构 · 2. 计算机网络体系结构 - 实体、协议、服务和 SAP');
    expect(describeHistoryPath('/net/deck/ch2?s=sec-ch2-hw-6', chapterPage))
      .toBe('计算机网络 · 计算机网络体系结构 · 2. 计算机网络体系结构 - 实体、协议、服务和 SAP · 简答第 6 题 · 协议与服务有何区别？有何关系？');
  });
  it('课程首页标题就是课程名时显示「课程名 · 总目录」，不重复', () => {
    expect(describeHistoryPath('/os', page('<h1>操作系统</h1>'))).toBe('操作系统 · 总目录');
  });

  it('练习首页、整份试卷与具体题目使用不同且准确的标题', () => {
    const paperTitle = '2022-2023 学年第一学期 · 试卷 A';
    expect(describeHistoryPath('/os/practice', page('<h1>在线练习</h1>')))
      .toBe('操作系统 · 在线练习首页');

    // 试卷页显式提供标题；即使动画残留节点里有「在线练习」标题，也不应覆盖试卷名。
    expect(describeHistoryPath('/os/practice/ac2022', page(
      '<div data-history-title="2022-2023 学年第一学期 · 试卷 A"><h1>在线练习</h1></div>',
    ))).toBe(`操作系统 · ${paperTitle}`);

    const questionPage = page(
      `<div data-history-title="${paperTitle} · 单选第 5 题"><h1>${paperTitle}</h1></div>`,
    );
    expect(describeHistoryPath('/os/practice/ac2022?s=p1-s5', questionPage))
      .toBe(`操作系统 · ${paperTitle} · 单选第 5 题`);

    // 没有显式标题时，仍能从题卡题型标签或题目 ID 得到具体题号。
    const visibleCard = page(
      `<h1>${paperTitle}</h1><div class="practice-q" data-qid="p1-f3"><span class="pq-kind">填空 3</span></div>`,
    );
    expect(describeHistoryPath('/os/practice/ac2022?s=p1-f3', visibleCard))
      .toBe(`操作系统 · ${paperTitle} · 填空第 3 题`);
    expect(describeHistoryPath('/os/practice/ac2022?s=p1-s5', page(`<h1>${paperTitle}</h1>`)))
      .toBe(`操作系统 · ${paperTitle} · 单选第 5 题`);

    expect(describeHistoryPath('/os/practice/ac2022', page('')))
      .toBe('操作系统 · 在线练习 · 试卷');
  });


  it('站点首页、账号页都有可读标题', () => {
    expect(describeHistoryPath('/', page(''))).toBe('首页');
    expect(describeHistoryPath('/account', page(''))).toBe('账号设置');
    expect(describeHistoryPath('/account/recover', page(''))).toBe('找回密码');
  });

  it('未上线的课程页用调用方给的课程名拼标题', () => {
    expect(describeHistoryPath('/course/数据结构', page(''), '数据结构')).toBe('数据结构 · 数据结构');
  });

  it('课程根页的标题已含课程名时不再重复加前缀', () => {
    // 计网总目录的主标题本身就带课程名，曾拼成「计算机网络 · 计算机网络 · 2025 课件复习手册」
    expect(describeHistoryPath('/net', page('<h1>计算机网络 · 2025 课件复习手册</h1>')))
      .toBe('计算机网络 · 2025 课件复习手册');
    expect(describeHistoryPath('/net', page('<h1>课件复习手册</h1>')))
      .toBe('计算机网络 · 课件复习手册');
    expect(describeHistoryPath('/net', page(''))).toBe('计算机网络 · 总目录');
  });
});
