import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { IconChevronUp } from './icons';

/** 置顶按钮的出现阈值：刚下滑一屏就浮出，不必等到页面很深处 */
export const TOP_BUTTON_SHOW_AT = 120;

/**
 * 回到顶部按钮（全站唯一实现）。
 *
 * 外观是白底圆形小钮（样式见 base.css 的 .pq-top / .mb-top），位置留给调用方：
 * 首页与练习页贴右侧进度轨，题库速览贴内容区右下角。图标统一用向上箭头
 * （chevron 是翻页/展开语义，回顶用向上箭头更准）。
 */
export function TopButton({
  onClick,
  className = '',
  label = '回到顶部',
  icon,
}: {
  onClick: () => void;
  className?: string;
  /** 无障碍名与悬停提示 */
  label?: string;
  icon?: ReactNode;
}) {
  return (
    <button type="button" className={className} aria-label={label} title={label} onClick={onClick}>
      {icon ?? <IconChevronUp size={16} />}
    </button>
  );
}

/**
 * 置顶按钮的入场/退场：统一用 motion 的弹簧动画，`AnimatePresence` 由本组件自己管，
 * 调用方只给 `show`。各页原来的手写 motion.button 一律换成它，避免 14 份参数各写一遍。
 */
export function MotionTopButton({
  show,
  reduced,
  onClick,
  className = '',
  label,
  icon,
  children,
}: {
  show: boolean;
  reduced: boolean | null;
  onClick?: () => void;
  className?: string;
  label?: string;
  icon?: ReactNode;
  /** 交给调用方的自定义按钮（如题库速览贴在滚动容器里的那颗），不给则用 TopButton */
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
          {children ?? (
            <TopButton
              onClick={onClick ?? (() => {})}
              className={className}
              label={label}
              icon={icon}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * 主站「回到顶部」：读 prefers-reduced-motion 后决定平滑滚动还是瞬移。
 * 练习页、首页共用同一套滚动语义。
 */
export const scrollToTop = () =>
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
