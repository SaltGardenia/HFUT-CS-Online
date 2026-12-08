import { TopButton } from './TopButton';

/**
 * 课程页 / 章节页右下角的置顶按钮。
 * 外观直接复用全站唯一的 TopButton（橙色实心玻璃圆 + 上箭头），
 * 这里只负责定位容器；不要再另写一套 GlassButton，否则会漏掉配色。
 */
export default function SectionCapsule() {
  return (
    <div className="section-capsule" role="navigation" aria-label="页面工具">
      <TopButton className="cap-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
    </div>
  );
}
