import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { courses } from '../courses/registry';
import { createAskAiController } from '../lib/askAi';

/** 章节及在线练习共用提问控制器。 */
export default function AskAiLayer() {
  const { pathname, search } = useLocation();
  // 计网的复习模式在 hash 查询串里（view=main/supplement/extra），切换时需重建按钮
  const view = new URLSearchParams(search).get('view') ?? '';

  useEffect(() => {
    const course = courses.find((c) => pathname === c.base || pathname.startsWith(c.base + '/'))?.name ?? '';
    const controller = createAskAiController(course);
    controller.scan();
    // 练习题会被筛选、分页或重新挂载；只观察目标节点变化，忽略控件自身的 DOM 更新。
    const selector = '.page[data-deck], .page[data-chapter], .page.practice-page, [data-ask-ai-practice]';
    const matchesTarget = (node: Node) =>
      node instanceof Element && (node.matches(selector) || node.querySelector(selector) !== null);
    let raf = 0;
    const observer = new MutationObserver(records => {
      if (!records.some(record => record.type === 'attributes' ||
        Array.from(record.addedNodes).some(matchesTarget) ||
        Array.from(record.removedNodes).some(matchesTarget))) return;
      if (!raf) raf = window.requestAnimationFrame(() => { raf = 0; controller.scan(); });
    });
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['data-ask-ai-practice'],
    });
    // 章节复习模式替换标题时保持原有补扫机制。
    const timers = [60, 160, 400, 900, 1600].map((ms) => window.setTimeout(controller.scan, ms));
    return () => {
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      timers.forEach((timer) => window.clearTimeout(timer));
      controller.destroy();
    };
  }, [pathname, view]);

  return null;
}
