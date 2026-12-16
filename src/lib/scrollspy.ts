import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';
import { useToc } from './toc';
import { isAutoScrolling } from './scroll';

/**
 * 精准 scroll-spy：按「最后一个滚过阈值线的标题」判定当前小节，
 * 保证侧栏指示器与右侧内容一一对应（含没有二级目录的一级标题）。
 * 阈值与 h2 的 scroll-margin-top 对齐，跳转落点即高亮点。
 *
 * 只在**目录里存在的条目**中选：右侧目录通常只收 h2，而正文还有 h3。
 * 若把 h3 也算作当前小节，滚到某个 h3 段时 activeId 会指向目录里没有的 id，
 * 侧栏就会一段没有任何高亮的「指示器消失」区间。
 */
export function useScrollSpy(rootRef: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  const { setActive, toc } = useToc();
  const reduced = useReducedMotion();
  // 目录条目 id：随页面上报的 toc 变化，用 ref 避免 effect 因 toc 频繁重跑
  const tocIdsRef = useRef<Set<string>>(new Set());
  tocIdsRef.current = new Set(toc.map((e) => e.id));
  // 供外部（toc 更新、字体/图片加载后）主动补算一次
  const recomputeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let raf = 0;

    const collectHeads = (root: HTMLElement) => {
      const all = Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]'));
      // 只考虑目录里有的条目；目录尚未上报时（首帧）退回全部标题
      const tocIds = tocIdsRef.current;
      return tocIds.size > 0 ? all.filter((h) => tocIds.has(h.id)) : all;
    };

    const compute = () => {
      raf = 0;
      // 程序化平滑滚动（点目录/标签跳转）途中不做中间态激活：
      // 目标项已在跳转时立即高亮，沿途激活只会让指示器逐条弹跳、侧栏反复滚动
      if (isAutoScrolling()) return;
      const root = rootRef.current;
      if (!root) return;
      // 每次实时取标题：正文可能晚于本 effect 挂载（路由切换、懒加载），
      // 只在挂载时抓一次会让首帧无标题、之后再也不算，指示器整段空白
      const candidates = collectHeads(root);
      if (candidates.length === 0) {
        setActive(null);
        return;
      }
      const topbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 52;
      const threshold = topbar + 28;
      let best: HTMLElement | null = null;
      for (const h of candidates) {
        // 标题按 DOM 序排列，滚过阈值线的最后一个即当前小节
        if (h.getBoundingClientRect().top <= threshold) best = h;
        else break;
      }
      // 滚到页底：尾节内容不足一屏时其标题永远够不到阈值线，
      // 此时最后一个标题就是当前小节（否则侧栏指示器永远指不到最后一项）
      const docEl = document.documentElement;
      if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 48) {
        best = candidates[candidates.length - 1] ?? best;
      }
      // 页面顶部（首个标题还没滚过阈值线）时仍有内容在阅读：首个标题即当前小节。
      // 否则指示器会在导语 / 页头那段内容里凭空消失，读到的内容与高亮对不上。
      setActive((best ?? candidates[0])?.id ?? null);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    recomputeRef.current = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    compute();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
      recomputeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps.concat(reduced));

  // 目录上报（页面 effect 晚于本 hook 的可能）或条目变化时补算一次，
  // 否则「只在目录里挑」的过滤会让首帧退回全部标题、漏掉正确落点
  useLayoutEffect(() => {
    recomputeRef.current?.();
  }, [toc]);
}
