// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  canGoBack,
  describeHistoryPath,
  previousHistoryIs,
  previousHistoryPath,
  recentHistoryEntries,
  recordHistoryEntry,
  resetHistoryPathMemory,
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
  it('由近及远列出已访问的页面，带标题；最多 8 条', () => {
    for (let i = 0; i <= 10; i += 1) {
      setHistoryIndex(i);
      recordHistoryEntry({ ...at(i === 0 ? '/' : `/os/chapter/ch${i}`), state: `标题 ${i}` });
    }
    setHistoryIndex(10);
    const entries = recentHistoryEntries();
    expect(entries).toHaveLength(8);
    expect(entries[0]).toMatchObject({ idx: 9, path: '/os/chapter/ch9', title: '标题 9' });
    expect(entries[7].idx).toBe(2);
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

  it('课程首页标题就是课程名时显示「课程名 · 总目录」，不重复', () => {
    expect(describeHistoryPath('/os', page('<h1>操作系统</h1>'))).toBe('操作系统 · 总目录');
  });

  it('练习页没有主标题时按路径推出', () => {
    expect(describeHistoryPath('/net/practice/paper-2024', page(''))).toBe('计算机网络 · 在线练习 · 试卷');
  });

  it('站点首页、账号页都有可读标题', () => {
    expect(describeHistoryPath('/', page(''))).toBe('首页');
    expect(describeHistoryPath('/account', page(''))).toBe('账号设置');
    expect(describeHistoryPath('/account/recover', page(''))).toBe('找回密码');
  });

  it('未上线的课程页用调用方给的课程名拼标题', () => {
    expect(describeHistoryPath('/course/数据结构', page(''), '数据结构')).toBe('数据结构 · 数据结构');
  });
});
