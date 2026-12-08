import { useEffect } from 'react';

/**
 * 主题 / 课程色切换后，让页面上的液态玻璃重新取样重绘。
 *
 * 为什么需要：GlassLayer 给每个宿主挂的 MutationObserver 只监听宿主自身
 * （class、aria-* 等），不监听 documentElement 上的 data-theme。
 * 切主题时按钮文字和 CSS 变量都换了，玻璃 canvas 却还留着旧主题的取样结果，
 * 要等鼠标悬浮触发重绘才纠正过来——表现就是「切了主题，按钮颜色没变」。
 *
 * 库暴露了 glass-measure 事件：宿主派发它，GlassLayer 就把该视图标记为 dirty，
 * 下一帧重新测量并重读颜色。这里在主题属性变化后统一派发一次，
 * 不改动库源码，也覆盖任意页面上任意数量的玻璃控件。
 */
export function useGlassThemeRefresh() {
  useEffect(() => {
    const refresh = () => {
      // 等一帧：让 React 的 data-theme 写入与 CSS 变量生效都落到计算样式上，
      // 否则玻璃读到的还是切换前的颜色
      requestAnimationFrame(() => {
        document
          .querySelectorAll<HTMLElement>('[data-glass-host]')
          .forEach((host) => host.dispatchEvent(new Event('glass-measure')));
      });
    };

    const mo = new MutationObserver(refresh);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-deck'],
    });
    return () => mo.disconnect();
  }, []);
}
