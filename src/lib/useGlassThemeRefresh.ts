import { useEffect } from 'react';

/**
 * 主题 / 课程色切换后，让页面上的液态玻璃重新取样重绘。
 *
 * 为什么需要：引擎自带一个 MutationObserver 监听 `data-theme`，把视图标脏后重画一帧。
 * 但实测它只让画布重画，**不重新读宿主的颜色**（`lens(refresh)` 里刷新颜色要走
 * `glass-measure` 那条路）。切到暗色后，按钮的 `data-glass-tone` 仍停在 `light`，
 * 文字和玻璃取样都是旧主题的——表现就是「切了主题，很多组件没跟上」。
 *
 * 库公开了 `glass-measure` 事件：宿主派发它，GlassLayer 会把该视图标记为 dirty，
 * 下一帧重新测量并重读颜色。这里在主题属性变化后统一派发一次：
 * 不动库源码，覆盖任意页面上任意数量的玻璃控件。
 *
 * 实测（首页，切到暗色 1.5s 后统计已就绪玻璃的 tone）：
 *   不派发：(light, light, light, dark…)  只有 1/6 跟上
 *   派发后：(dark, dark, dark, dark…)    全部跟上
 */
/** 主题表面的颜色过渡时长（见 base.css 的 body/.topbar/.page 过渡），之后颜色才稳定 */
const THEME_TRANSITION_MS = 240;

export function useGlassThemeRefresh() {
  useEffect(() => {
    const notify = () => {
      document
        .querySelectorAll<HTMLElement>('[data-glass-host]')
        .forEach((host) => host.dispatchEvent(new Event('glass-measure')));
    };

    const refresh = () => {
      // 两拍，缺一不可：
      //  1) 立刻派发一次，让首帧就有变化（过渡途中读到的颜色还不准，但至少开始重绘）；
      //  2) 等主题过渡跑完（body 等表面有 240ms 的 background-color 过渡）再派发一次。
      //     玻璃取的是「最近的不透明背景」= body 的 backgroundColor，过渡途中读到的
      //     是中间色，采样出来的 tone 与主题对不上——这就是「切了主题很多组件没跟上」。
      requestAnimationFrame(notify);
      window.setTimeout(notify, THEME_TRANSITION_MS + 40);
    };

    const mo = new MutationObserver(refresh);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-deck'],
    });
    return () => mo.disconnect();
  }, []);
}
