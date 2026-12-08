/**
 * 测试环境垫片。
 *
 * jsdom 至今没有实现 Popover API（`showPopover` / `hidePopover` / `:popover-open`），
 * 而液态玻璃的 GlassDialog 依赖它把弹层提升到 top-layer——元素带 `popover` 属性时，
 * UA 样式表默认 `display: none`，jsdom 又不认识 `:popover-open` 伪类，
 * 于是弹层在测试里永远是 `display: none`，`getByRole` 找不到。
 *
 * 浏览器里不存在这个问题（已在 Chrome 实测），所以这里只补齐 jsdom 缺的那一小块：
 * showPopover/hidePopover 切换一个属性，再用少量 CSS 让弹层可见。
 */

if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  const shown = new WeakSet<HTMLElement>();

  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    writable: true,
    value(this: HTMLElement) {
      shown.add(this);
      this.setAttribute('data-popover-open', '');
      this.style.display = 'block';
      this.dispatchEvent(new Event('toggle', { bubbles: false }) as never);
    },
  });

  Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
    configurable: true,
    writable: true,
    value(this: HTMLElement) {
      shown.delete(this);
      this.removeAttribute('data-popover-open');
      this.style.display = 'none';
      this.dispatchEvent(new Event('toggle', { bubbles: false }) as never);
    },
  });

  Object.defineProperty(HTMLElement.prototype, 'togglePopover', {
    configurable: true,
    writable: true,
    value(this: HTMLElement) {
      if (shown.has(this)) this.hidePopover();
      else this.showPopover();
      return shown.has(this);
    },
  });

  Object.defineProperty(HTMLElement.prototype, 'matches', {
    configurable: true,
    writable: true,
    value: function (this: HTMLElement, selector: string) {
      if (selector === ':popover-open') return shown.has(this);
      return Element.prototype.matches.call(this, selector);
    },
  });
}

/**
 * jsdom 也没有 Web Animations API。@ui-sdk/core 在弹层退场时等 `el.getAnimations()`
 * 全部结束再卸载，没有这个方法会直接抛错。这里返回空数组，
 * 等于「没有进行中的动画」——弹层立即卸载，正是测试期望的结果。
 */
if (typeof Element !== 'undefined' && typeof Element.prototype.getAnimations !== 'function') {
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    writable: true,
    value: () => [],
  });
}

/**
 * jsdom 没有 ResizeObserver。液态玻璃的 GlassActionButton 用它在标签文字变化时
 * 重新量宽度，缺了会在挂载阶段直接抛 ReferenceError。
 * 这里给一个空实现：测试不依赖真实尺寸，只要 observe/disconnect 存在即可。
 */
if (typeof globalThis.ResizeObserver === 'undefined') {
  class NoopResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = NoopResizeObserver as unknown as typeof ResizeObserver;
}

/**
 * 命令式挂载的 React 岛（如 lib/askAi.ts 的按钮）要在测试里用 act() 冲刷。
 * react 只有在全局置了这个标志时才允许在 act 环境外 flush effect，否则
 * createRoot().render() 的副作用被推迟到下一次事件循环，断言时 DOM 还是空的。
 */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
