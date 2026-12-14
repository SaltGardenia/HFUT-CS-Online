import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProbabilityFormulaBook from '../components/course/ProbabilityFormulaBook';
import { chapters } from '../content/prob/formulas';

const scrollTo = vi.fn();

beforeEach(() => {
  scrollTo.mockClear();
  Object.defineProperty(window, 'scrollTo', {
    configurable: true,
    value: scrollTo,
  });
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: 390,
  });
  // jsdom 31.1 起自带 matchMedia，但不模拟布局、一律返回 matches: false，
  // 会让移动端分支失效；这里按 innerWidth 还原真实的媒体查询结果。
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: /max-width:\s*760px/.test(query) ? window.innerWidth <= 760 : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ProbabilityFormulaBook', () => {
  it('shows every topic and every formula page in one expanded document', () => {
    const { container } = render(<ProbabilityFormulaBook />);
    const expectedPages = chapters.reduce((total, chapter) => total + chapter.pages.length, 0);

    expect(container.querySelectorAll('.prob-formula-chapter')).toHaveLength(chapters.length);
    expect(container.querySelectorAll('.prob-formula-page')).toHaveLength(expectedPages);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(chapters.length);
    expect(container.querySelector('select')).toBeNull();
    expect(screen.queryByText('上一页')).toBeNull();
    expect(screen.queryByText('下一页')).toBeNull();
  });

  it('shows topic names without repeating the Chinese numbering already shown by the index', () => {
    render(<ProbabilityFormulaBook />);
    const navigation = screen.getByRole('navigation', { name: '公式手册目录' });

    expect(within(navigation).getByRole('button', { name: /^01.*随机事件$/ })).toBeTruthy();
    expect(within(navigation).getByRole('button', { name: /^08.*假设检验$/ })).toBeTruthy();
    expect(within(navigation).queryByRole('button', { name: /一、随机事件/ })).toBeNull();
  });

  it('scrolls the selected chapter below both the mobile top bar and sticky topic directory', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains('topbar')) {
        return { x: 0, y: 0, top: 0, right: 390, bottom: 70, left: 0, width: 390, height: 70, toJSON: () => ({}) };
      }
      if (this.classList.contains('prob-formula-sidebar')) {
        return { x: 0, y: 76, top: 76, right: 390, bottom: 180, left: 0, width: 390, height: 104, toJSON: () => ({}) };
      }
      if (this.classList.contains('prob-formula-chapter')) {
        const index = Number(this.getAttribute('data-chapter-index') ?? 0);
        const top = 500 + index * 100;
        return { x: 0, y: top, top, right: 390, bottom: top + 80, left: 0, width: 390, height: 80, toJSON: () => ({}) };
      }
      return { x: 0, y: 0, top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0, toJSON: () => ({}) };
    });

    render(<ProbabilityFormulaBook />);
    const navigation = screen.getByRole('navigation', { name: '公式手册目录' });
    expect(within(navigation).getAllByRole('button')).toHaveLength(chapters.length);

    fireEvent.click(within(navigation).getByRole('button', { name: /假设检验/ }));

    expect(scrollTo).toHaveBeenCalledWith({
      top: 500 + (chapters.length - 1) * 100 - 200,
      behavior: 'smooth',
    });
  });
});
