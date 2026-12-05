import { describe, expect, it } from 'vitest';
import {
  networkHomeworkHistoryTitle,
  resolveNetworkHistoryTitle,
} from '../content/net/history';

describe('计算机网络历史记录标题', () => {
  it('第1章使用2025版课件正式名称，而不是旧讲义的“概论”', () => {
    expect(resolveNetworkHistoryTitle('/net/deck/ch1'))
      .toBe('计算机网络 · 计算机网络概述');
    expect(networkHomeworkHistoryTitle(1, 3))
      .toBe('计算机网络 · 计算机网络概述 · 7. 按网络交换技术分类 ★ · 作业第 3 题');
  });

  it('章节首页使用真实章节名称，不显示内部路由 ID', () => {
    expect(resolveNetworkHistoryTitle('/net/deck/ch2'))
      .toBe('计算机网络 · 计算机网络体系结构');
  });

  it('旧讲义锚点先映射到课件主线，再显示 H2 - H3 层级', () => {
    const title = resolveNetworkHistoryTitle('/net/deck/ch2?s=sec-ch2-arch-h2');
    expect(title).toContain('5. 实体、协议、服务和服务访问点');
    expect(title).toContain('层、实体、协议、接口与服务访问点的辨析');
  });

  it('作业第 6 题显示关联的大标题和小标题', () => {
    const title = networkHomeworkHistoryTitle(2, 6);
    expect(title).toContain('5. 实体、协议、服务和服务访问点');
    expect(title).toContain('层、实体、协议、接口与服务访问点的辨析');
    expect(title).toContain('作业第 6 题');
  });

  it('作业第 8 题显示其关联的 OSI 大标题', () => {
    const title = networkHomeworkHistoryTitle(2, 8);
    expect(title).toContain('6. OSI/RM 基本概念、结构及七层功能');
    expect(title).toContain('作业第 8 题');
  });

  it('没有知识点锚点时也能修复旧历史标题', () => {
    expect(resolveNetworkHistoryTitle('/net/deck/ch2?view=main'))
      .toBe('计算机网络 · 计算机网络体系结构');
  });
});
