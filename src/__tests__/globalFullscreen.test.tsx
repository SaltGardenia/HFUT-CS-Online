import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GlobalFullscreenToggle from '../components/GlobalFullscreenToggle';

let fullscreenElement: Element | null = null;
let requestFullscreen: ReturnType<typeof vi.fn>;
let exitFullscreen: ReturnType<typeof vi.fn>;

describe('全站全屏控制', () => {
  beforeEach(() => {
    fullscreenElement = null;
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: true,
    });
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => fullscreenElement,
    });
    requestFullscreen = vi.fn(async () => {
      fullscreenElement = document.documentElement;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    exitFullscreen = vi.fn(async () => {
      fullscreenElement = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreen,
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: exitFullscreen,
    });
  });

  afterEach(() => cleanup());

  it('从任意页面进入全屏，并根据浏览器状态切换为退出按钮', async () => {
    render(<GlobalFullscreenToggle />);
    const enterButton = screen.getByRole('button', { name: '进入全屏' });
    expect(enterButton.textContent).toBe('');
    fireEvent.click(enterButton);
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '退出全屏' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: '退出全屏' }));
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '进入全屏' })).toBeTruthy();
    });
  });

  it('浏览器不支持全屏时禁用入口并给出说明', () => {
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: false,
    });
    render(<GlobalFullscreenToggle />);
    const button = screen.getByRole('button', { name: '进入全屏' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.title).toContain('不支持');
  });
});
