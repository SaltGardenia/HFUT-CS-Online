import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { IconArrowUp } from './icons';
import { GlassButton } from './liquid-glass';

/** 固定定位时的水平对齐：cx 居中、right 贴右缘；不给则由调用方用 className 定位 */
type Align = 'cx' | 'right';

const placement: Record<Align, string> = {
  cx: 'left-1/2 -translate-x-1/2',
  right: 'right-[var(--top-btn-right,24px)]',
};

/**
 * 回到顶部按钮（全站唯一实现）：库的圆形 GlassButton，md 尺寸（宽高皆 40px），
 * 橙色实心玻璃 + 竖直上箭头。位置留给调用方——居中交 `align="cx"`，
 * 其余用 `className`（首页贴右侧进度轨、题库贴内容区右下角）。
 */
export function TopButton({
  onClick,
  className = '',
  align,
}: {
  onClick: () => void;
  className?: string;
  align?: Align;
}) {
  return (
    <GlassButton
      type="button"
      size="md"
      material="tinted"
      // 橙色实心玻璃（库里 tinted 取按钮自己的背景色），图标用深色字，在橙底上才读得清
      className={`top-btn bg-amber-600 text-neutral-950 ${align ? placement[align] : ''} ${className}`}
      aria-label="回到顶部"
      onClick={onClick}
    >
      <IconArrowUp />
    </GlassButton>
  );
}

/**
 * 置顶按钮的入场/退场：统一用 motion 的弹簧动画，`AnimatePresence` 由本组件自己管，
 * 调用方只给 `show`。外壳撑住布局，玻璃按钮在里面。
 */
export function MotionTopButton({
  show,
  reduced,
  onClick,
  className = '',
  align,
  children,
}: {
  show: boolean;
  reduced: boolean | null;
  onClick?: () => void;
  className?: string;
  align?: Align;
  /** 交给调用方的定位外壳（需要自定义位置时用），不给则由 className 决定 */
  children?: ReactNode;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="top-btn-wrap"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 30 }}
        >
          {children ?? <TopButton onClick={onClick ?? (() => {})} className={className} align={align} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
