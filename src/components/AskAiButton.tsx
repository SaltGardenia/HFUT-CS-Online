import { useEffect, useState } from 'react';
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassSwap } from './liquid-glass';

/**
 * 章节标题右侧的「问问 AI」按钮。
 *
 * 扫描标题、拼提示词、记住平台偏好、下拉菜单的展开与定位都仍由 lib/askAi.ts 负责；
 * 这里只承接外观：用库的 GlassButtonGroup 渲染「主链接 + 平台切换」这一对分裂按钮。
 * askAi.ts 通过 handle 推状态（平台变了、下拉开了没），下拉面板本身仍由它命令式填充。
 */
export interface AskAiView {
  /** 主按钮跳转地址（已按当前平台拼好提示词） */
  href: string;
  /** 当前平台名 */
  providerName: string;
  /** 主按钮 title 提示 */
  hint: string;
  /** 主按钮无障碍名 */
  primaryLabel: string;
  /** 下拉是否展开 */
  open: boolean;
}

export type AskAiHandle = {
  /** askAi.ts 调用，把最新状态推进组件 */
  update: (patch: Partial<AskAiView>) => void;
  /** 组件挂载时接管 update */
  subscribe: (apply: (patch: Partial<AskAiView>) => void) => void;
};

function SparkGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 13.9 8.1 19 10 13.9 11.9 12 17 10.1 11.9 5 10 10.1 8.1 12 3" />
      <path d="M19 13v6M16 16h6M5 3v4M3 5h4" />
    </svg>
  );
}

function ChevronGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function AskAiButton({
  initial,
  handle,
  onPrimaryClick,
  onToggle,
}: {
  initial: AskAiView;
  /** 由 askAi.ts 创建并持有，用来把最新状态推进组件 */
  handle: AskAiHandle;
  onPrimaryClick: () => void;
  /** 切换下拉；askAi.ts 自己负责定位与关闭别人 */
  onToggle: () => void;
}) {
  const [view, setView] = useState(initial);
  useEffect(() => {
    // 挂载后把 setter 交给 askAi.ts：平台切换、下拉开合都由它发起
    handle.subscribe((patch) => setView((v) => ({ ...v, ...patch })));
  }, [handle]);

  // 主按钮：渲染成真链接。库的 render 合并顺序是「工具栏 props 在前、你的元素 props 在后」，
  // 所以 className / title / aria-label / onClick 要写在 <a> 上，写在 Item 上会被元素覆盖掉。
  return (
    <GlassButtonGroup aria-label="问问 AI" size="sm" className="ask-ai-group">
      <GlassButtonGroupItem linkAs>
        <a
          className="ask-ai-primary-glass"
          href={view.href}
          target="_blank"
          rel="noopener noreferrer"
          title={view.hint}
          aria-label={view.primaryLabel}
          onClick={onPrimaryClick}
        >
          <SparkGlyph />
          {/* 文案会随平台切换刷新，交给 GlassSwap 做模糊换字 */}
          <GlassSwap>
            <span className="ask-ai-label">问问 AI</span>
          </GlassSwap>
          <GlassSwap>
            <span className="ask-ai-current">{view.providerName}</span>
          </GlassSwap>
        </a>
      </GlassButtonGroupItem>
      <GlassButtonGroupSeparator />
      <GlassButtonGroupItem
        className="ask-ai-toggle-glass"
        aria-label="选择 AI 平台"
        aria-expanded={view.open}
        onClick={onToggle}
      >
        <GlassSwap>
          <ChevronGlyph />
        </GlassSwap>
      </GlassButtonGroupItem>
    </GlassButtonGroup>
  );
}
