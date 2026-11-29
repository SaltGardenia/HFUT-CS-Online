import { describe, expect, it } from 'vitest';
import { ReadingIntent, crossedKnowledgeBoundary } from '../lib/readingIntent';

describe('阅读记录的主动滚动判定', () => {
  it('搜索定位、布局变化和返回恢复均不能单独写入记录', () => {
    const gate = new ReadingIntent(true);
    expect(gate.accept(1600, 100)).toBe(false);
    expect(gate.accept(1800, 300)).toBe(false);
    expect(gate.accept(1000, 2500)).toBe(false);
  });

  it('搜索后只有实际向下翻页才开启记录，向上浏览不覆盖旧记录', () => {
    const gate = new ReadingIntent(true);
    gate.arm(-1, 1500, 100);
    expect(gate.accept(1400, 150)).toBe(false);
    gate.arm(1, 1400, 200);
    expect(gate.accept(1400, 210)).toBe(false);
    expect(gate.accept(1440, 230)).toBe(true);
    gate.arm(-1, 1440, 300);
    expect(gate.accept(1420, 350)).toBe(true);
  });

  it('程序化平滑滚动不能消费为阅读输入，点击清除未使用的滚动意图', () => {
    const gate = new ReadingIntent(true);
    gate.arm(1, 200, 100);
    expect(gate.accept(500, 120, true)).toBe(false);
    gate.cancel();
    expect(gate.accept(800, 130)).toBe(false);
  });

  it('普通页面允许向上调整位置；过期的输入不授予写入权限', () => {
    const gate = new ReadingIntent(false);
    gate.arm(-1, 800, 100);
    expect(gate.accept(700, 200)).toBe(true);
    expect(gate.accept(600, 2000)).toBe(false);
  });
});

describe('搜索临时查阅的知识点边界', () => {
  it('同一个知识点内任意幅度的上下翻阅都不写入，跨过下一个标题才恢复记录', () => {
    const gate = new ReadingIntent(true, true);
    const boundary = 2400;
    gate.arm(1, 1000, 100);
    expect(gate.accept(1300, 150, false, crossedKnowledgeBoundary(1000, 1300, boundary))).toBe(false);
    gate.arm(-1, 1300, 200);
    expect(gate.accept(1100, 250)).toBe(false);
    gate.arm(1, 1100, 300);
    expect(gate.accept(2399, 350, false, crossedKnowledgeBoundary(1100, 2399, boundary))).toBe(false);
    expect(gate.accept(2402, 400, false, crossedKnowledgeBoundary(2399, 2402, boundary))).toBe(true);
    gate.arm(1, 2402, 450);
    expect(gate.accept(2500, 500)).toBe(true);
    gate.arm(-1, 2500, 550);
    expect(gate.accept(2450, 600)).toBe(true);
  });
  it('没有下一知识点或自动跨过标题，不会解除临时查阅状态', () => {
    const gate = new ReadingIntent(true, true);
    gate.arm(1, 100, 10);
    expect(gate.accept(300, 20, true, true)).toBe(false);
    expect(gate.accept(400, 30, false, crossedKnowledgeBoundary(300, 400, null))).toBe(false);
    expect(crossedKnowledgeBoundary(400, 300, 350)).toBe(false);
    expect(crossedKnowledgeBoundary(400, 500, 350)).toBe(false);
  });
});
