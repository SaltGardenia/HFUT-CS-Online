import { useEffect, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';
import { useToc } from './toc';
import { isAutoScrolling } from './scroll';

/**
 * 精准 scroll-spy：按「最后一个滚过阈值线的标题」判定当前小节，
 * 保证侧栏指示器与右侧内容一一对应（含没有二级目录的一级标题）。
 * 阈值与 h2 的 scroll-margin-top 对齐，跳转落点即高亮点。
 */
export function useScrollSpy(rootRef: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  const { setActive } = useToc();
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const heads = Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]'));
    if (heads.length === 0) return;

    let raf = 0;
    const compute = () => {
      raf = 0;
      // 程序化平滑滚动（点目录/标签跳转）途中不做中间态激活：
      // 目标项已在跳转时立即高亮，沿途激活只会让指示器逐条弹跳、侧栏反复滚动
      if (isAutoScrolling()) return;
      const topbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 52;
      const threshold = topbar + 28;
      let best: HTMLElement | null = null;
      for (const h of heads) {
        // 标题按 DOM 序排列，滚过阈值线的最后一个即当前小节
        if (h.getBoundingClientRect().top <= threshold) best = h;
        else break;
      }
      // 滚到页底：尾节内容不足一屏时其标题永远够不到阈值线，
      // 此时最后一个标题就是当前小节（否则侧栏指示器永远指不到最后一项）
      const docEl = document.documentElement;
      if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 48) {
        best = heads[heads.length - 1] ?? best;
      }
      setActive(best ? best.id : null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    compute();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps.concat(reduced));
}
