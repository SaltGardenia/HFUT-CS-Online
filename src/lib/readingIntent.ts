/** 阅读记录只接受有用户输入且发生真实滚动的位置；路由定位本身不是阅读。 */
export class ReadingIntent {
  private direction: -1 | 1 | 0 = 0;
  private until = 0;
  private baseline = 0;
  private started = false;

  constructor(private readonly requireDownFirst: boolean, private readonly requireNextKnowledgePoint = false) {}

  arm(direction: -1 | 1, y: number, now: number) {
    // 连续同向输入保留基线，使小幅触控板滚动也能累计。
    if (this.direction !== direction || now > this.until) this.baseline = y;
    this.direction = direction;
    this.until = now + 900;
  }

  cancel() {
    this.direction = 0;
    this.until = 0;
  }

  accept(y: number, now: number, programmatic = false, crossedNextKnowledgePoint = false): boolean {
    if (programmatic || !this.direction || now > this.until) return false;
    const delta = y - this.baseline;
    // 亚像素/触控板恰好越过标题也算跨节，不能因 2px 防抖永久漏记。
    if ((Math.abs(delta) < 2 && !crossedNextKnowledgePoint) || Math.sign(delta) !== this.direction) return false;
    this.baseline = y;
    if (!this.started && ((this.requireDownFirst && delta < 0) ||
        (this.requireNextKnowledgePoint && (delta < 0 || !crossedNextKnowledgePoint)))) return false;
    this.started = true;
    // 惯性滚动可持续更新，但每次都必须有真实位移。
    this.until = now + 350;
    return true;
  }
}

/** 必须由上往下跨过后续标题的阅读线；仅进入视口或停在命中知识点内不算。 */
export function crossedKnowledgeBoundary(before: number, after: number, boundary: number | null): boolean {
  return boundary !== null && Number.isFinite(boundary) && before < boundary && after >= boundary;
}

/** 找到命中锚点之后的第一个真实二/三级知识点标题。
 * 动态读取位置，避免图片、公式或字体加载改变布局后使用错误的像素阈值。
 */
export function nextKnowledgeBoundary(anchorId: string): number | null {
  const anchor = document.getElementById(anchorId);
  const page = anchor?.closest('.page');
  if (!anchor || !page) return null;
  const next = Array.from(page.querySelectorAll<HTMLElement>('h2[id], h3[id]')).find(
    heading => heading !== anchor && Boolean(anchor.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING),
  );
  if (!next) return null;
  const topbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 52;
  return window.scrollY + next.getBoundingClientRect().top - (topbar + 28);
}
