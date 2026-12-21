// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import BackNav from '../components/BackNav';
import { recordHistoryEntry, resetHistoryPathMemory } from '../lib/navigationHistory';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  resetHistoryPathMemory();
  window.history.replaceState({ idx: 0 }, '');
  // jsdom 没有实现 scrollIntoView，UI SDK 的菜单定位会调用它
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetHistoryPathMemory();
});

/** 把当前 pathname、这一跳的导航类型（PUSH / POP）与 state 渲染出来，便于断言「压栈」/「退历史」/「返回原位」 */
function Probe() {
  const location = useLocation();
  const type = useNavigationType();
  const state = location.state as { restoreScroll?: { restore?: boolean } } | null;
  return (
    <span data-testid="where">
      {location.pathname}|{type}|{state?.restoreScroll?.restore === true ? 'restore' : 'none'}
    </span>
  );
}
/** 顶栏返回 + 历史记录面板；initialEntries 模拟历史栈，需要时用 recordHistoryEntry 补齐 idx */
function show(entries: string[], index = entries.length - 1) {
  const view = render(
    <MemoryRouter initialEntries={entries} initialIndex={index}>
      <BackNav />
      <Probe />
      <Routes>
        <Route path="*" element={<div />} />
      </Routes>
    </MemoryRouter>,
  );
  const raw = () => view.getByTestId('where').textContent ?? '';
  /** 断言用：只保留「路径|导航类型」，不含 state */
  const where = () => raw().split('|').slice(0, 2).join('|');
  /** 这一跳携带的返回原位信号 */
  const whereState = () => raw().split('|')[2] ?? '';
  const up = () => view.container.querySelector<HTMLButtonElement>('.topbar-up')!;
  const history = () => view.container.querySelector<HTMLButtonElement>('.topbar-history')!;
  return { view, where, whereState, up, history };
}

describe('顶栏：返回 + 历史', () => {
  it('首页：返回不可用，说明已在站点首页', () => {
    const { up } = show(['/']);
    expect(up().disabled).toBe(true);
    expect(up().getAttribute('aria-label')).toBe('已在站点首页');
  });

  it('课程根页：返回指向站点首页', () => {
    const { up } = show(['/net']);
    expect(up().disabled).toBe(false);
    expect(up().getAttribute('aria-label')).toBe('返回：首页');
    expect(up().getAttribute('title')).toBe('返回：首页');
  });

  it('课程深层页：不按浏览历史，一律回到站点首页', () => {
    // 上一步是练习页，按浏览后退会去 /net/practice；返回必须去首页
    const { up, where } = show(['/net/practice', '/net/deck/ch2']);
    fireEvent.click(up());
    expect(where()).toBe('/|PUSH');
  });

  it('练习、附件页同样回站点首页', () => {
    for (const page of ['/net/practice', '/net/attachments', '/os/chapter/ch3']) {
      const { up, where, view } = show(['/', page]);
      fireEvent.click(up());
      expect(where()).toBe('/|PUSH');
      view.unmount();
    }
  });

  it('在线练习子页面：试卷、错题本、收藏本先回练习总览', () => {
    for (const page of ['/net/practice/net-2022a', '/net/practice/wrongbook', '/net/practice/favorites']) {
      const { up, where, view } = show(['/', '/net', page]);
      expect(up().getAttribute('aria-label')).toBe('返回：在线练习');
      fireEvent.click(up());
      expect(where()).toBe('/net/practice|PUSH');
      view.unmount();
    }
  });

  it('redirectsTo 课程（首页就是练习页）：试卷仍回该课的练习总览', () => {
    const { up, where } = show(['/ai/practice/ai-2022a']);
    expect(up().getAttribute('aria-label')).toBe('返回：在线练习');
    fireEvent.click(up());
    expect(where()).toBe('/ai/practice|PUSH');
  });

  it('学习通题库子页：先回题库总览，与「结束本组」一致', () => {
    for (const page of ['/quiz/maogai/session/quiz', '/quiz/maogai/browse', '/quiz/maogai/book/wrong']) {
      const { up, where, view } = show(['/quiz/maogai', page]);
      expect(up().getAttribute('aria-label')).toBe('返回：题库总览');
      fireEvent.click(up());
      expect(where()).toBe('/quiz/maogai|PUSH');
      view.unmount();
    }
  });

  it('各课程层级矩阵：章节/练习总览/附件 → 首页，练习子页面 → 练习总览', () => {
    const cases: Array<[string, string]> = [
      ['/net/deck/ch1', '/'],
      ['/os/chapter/ch3', '/'],
      ['/ca/chapter/ch1', '/'],
      ['/net/attachments', '/'],
      ['/ai/attachments', '/'],
      ['/ds/visual', '/'],
      ['/ds/simulator', '/'],
      ['/os/practice', '/'],
      ['/os/practice/os-2022a', '/os/practice'],
      ['/ca/practice/wrongbook', '/ca/practice'],
      ['/math/practice/favorites', '/math/practice'],
      ['/phys/practice/phys-1', '/phys/practice'],
      ['/db/practice/db-1', '/db/practice'],
      ['/st/practice/st-1', '/st/practice'],
      ['/se/practice/se-1', '/se/practice'],
    ];
    for (const [from, to] of cases) {
      const { up, where, view } = show([from]);
      fireEvent.click(up());
      expect(where(), from).toBe(`${to}|PUSH`);
      view.unmount();
    }
  });

  it('上一页就是返回目标时：带回原位信号，让目标页恢复离开时的位置', () => {
    // 历史栈：0 首页 → 1 在线练习 → 2 试卷（当前）；返回目标正是上一页
    for (const [idx, pathname] of [
      [0, '/'],
      [1, '/net/practice'],
      [2, '/net/practice/paper-2024'],
    ] as const) {
      window.history.replaceState({ idx }, '');
      recordHistoryEntry({ pathname });
    }
    const { up, where, whereState } = show(['/', '/net/practice', '/net/practice/paper-2024']);
    expect(whereState()).toBe('none');
    fireEvent.click(up());
    expect(where()).toBe('/net/practice|PUSH');
    // 只发信号，不带坐标：恢复值由练习总览按自己的路径取
    expect(whereState()).toBe('restore');
  });

  it('上一页不是返回目标时（来路不同）：按普通导航回顶部，不带原位信号', () => {
    // 历史栈：0 首页 → 1 在线练习 → 2 附件（当前）；返回目标是课程首页，不是上一页
    for (const [idx, pathname] of [
      [0, '/'],
      [1, '/net/practice'],
      [2, '/net/attachments'],
    ] as const) {
      window.history.replaceState({ idx }, '');
      recordHistoryEntry({ pathname });
    }
    const { up, where, whereState } = show(['/', '/net/practice', '/net/attachments']);
    expect(up().getAttribute('aria-label')).toBe('返回：首页');
    fireEvent.click(up());
    expect(where()).toBe('/|PUSH');
    expect(whereState()).toBe('none');
  });

  it('账号子页面退回账号设置，不在课程内不落到首页', () => {
    const { up, where } = show(['/account/recover']);
    expect(up().getAttribute('aria-label')).toBe('返回：账号设置');
    fireEvent.click(up());
    expect(where()).toBe('/account|PUSH');
  });

  it('两枚按钮各自的提示与图标；历史键是展开面板的开关', () => {
    const { up, history } = show(['/net/deck/ch1']);
    expect(up().getAttribute('title')).toBe('返回：首页');
    expect(history().getAttribute('title')).toBe('最近查看');
    // 自绘面板而非库菜单：按钮常驻，用 aria-expanded 表示开合
    expect(history().getAttribute('aria-expanded')).toBe('false');
  });

  it('历史菜单列出最近停留的页面，选一条退到那一步', () => {
    // 历史栈：0 首页 → 1 计网总目录 → 2 第1章 → 3 第2章（当前）
    for (const [idx, pathname, state] of [
      [0, '/', '站点首页'],
      [1, '/net', '计算机网络 · 总目录'],
      [2, '/net/deck/ch1', '计算机网络 · 第 1 章 概述'],
      [3, '/net/deck/ch2', '计算机网络 · 第 2 章 物理层'],
    ] as const) {
      window.history.replaceState({ idx }, '');
      recordHistoryEntry({ pathname, state });
    }

    const { view, history, where } = show(['/', '/net', '/net/deck/ch1', '/net/deck/ch2']);
    window.history.replaceState({ idx: 3 }, '');
    fireEvent.click(history());

    const items = Array.from(view.container.querySelectorAll<HTMLElement>('.history-item'));
    // 三条历史 + 末尾「回到站点首页」
    expect(items.map((i) => i.querySelector('.history-item-title')?.textContent)).toEqual([
      '计算机网络 · 第 1 章 概述',
      '计算机网络 · 总目录',
      '站点首页',
      '回到站点首页',
    ]);
    // 最近一条加粗标出
    expect(items[0].classList.contains('nearest')).toBe(true);

    fireEvent.click(items[1]); // 回到计网总目录，跨两步
    expect(where()).toBe('/net|POP');
  });

  it('没有浏览记录时菜单给出空态，仍能回首页', () => {
    const { view, where, history } = show(['/net/deck/ch1']);
    fireEvent.click(history());
    expect(view.container.querySelector('.history-empty')?.textContent).toBe('还没有浏览记录');
    const home = Array.from(view.container.querySelectorAll<HTMLElement>('.history-item')).find(
      (i) => i.textContent?.includes('回到站点首页'),
    )!;
    fireEvent.click(home);
    expect(where()).toBe('/|PUSH');
  });
});
