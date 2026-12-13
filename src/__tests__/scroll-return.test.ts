import { describe, expect, it } from 'vitest';
import { getRestoreScroll, makeRestoreScroll } from '../lib/scrollMemory';

describe('顶栏返回 · 原位恢复信号', () => {
  it('返回信号只表达「请恢复原位」，不带坐标', () => {
    // 点击返回时读到的是详情页的 scrollY，拿它恢复上一级只会回到顶部；
    // 恢复值必须由目标页按自己的路径现取。
    expect(getRestoreScroll(makeRestoreScroll())).toEqual({ restore: true });
  });

  it('普通导航的 state（无信号）不误触发恢复', () => {
    expect(getRestoreScroll(undefined)).toBeNull();
    expect(getRestoreScroll(null)).toBeNull();
    expect(getRestoreScroll('章节标题')).toBeNull();
    expect(getRestoreScroll({ title: '章节' })).toBeNull();
    expect(getRestoreScroll({ restoreScroll: { scrollY: 620 } })).toBeNull();
    expect(getRestoreScroll({ restoreScroll: { restore: false } })).toBeNull();
  });
});
