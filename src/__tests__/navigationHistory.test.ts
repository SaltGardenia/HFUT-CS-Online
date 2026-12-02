// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  canGoBack,
  previousHistoryIs,
  previousHistoryPath,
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
