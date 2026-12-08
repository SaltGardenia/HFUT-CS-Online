import { useEffect, useRef, useState } from 'react';
import { GlassButton, GlassSlideToConfirm } from '../liquid-glass';

interface ClearProgressProps {
  /** 当前作用域内已作答的题数：0 时按钮禁用（没有可清的东西） */
  done: number;
  /** 确认后的清空动作：调用方按自己的存储作用域实现（本卷 / 本章 / 全部） */
  onClear: () => void;
  /** 确认层说明，必须写明作用范围，避免用户误以为会清掉其它试卷 */
  tip: string;
  /** 按钮与确认层标题文案 */
  label?: string;
}

/** 成功后停在结果上多久，再收回成「清空进度」按钮 */
const RESET_AFTER = 1400;

/**
 * 「清空进度」按钮：点一下，按钮原位换成 GlassSlideToConfirm 滑块，
 * 滑到底才真正清空——用一次刻意的拖拽代替确认弹窗，不再打断页面。
 *
 * 作用域由调用方决定（本卷 / 本章 / 本课全部），这里只管这一处交互。
 * 取消：点滑块以外，或按 Esc；键盘也能确认（End，或按住空格/回车拉到底）。
 */
export default function ClearProgress({ done, onClear, tip, label = '清空进度' }: ClearProgressProps) {
  const [armed, setArmed] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  // 只有用键盘/按钮把状态切过来时才交还焦点；鼠标点开后不抢焦点
  const refocus = useRef(false);

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    const root = rootRef.current;
    const target = armed ? root?.querySelector<HTMLElement>('[role="slider"]') : root?.querySelector<HTMLElement>('button');
    target?.focus();
  }, [armed]);

  // 点滑块以外就收回去；Esc 同理。读屏用户同样能用。
  useEffect(() => {
    if (!armed) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setArmed(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      refocus.current = true;
      setArmed(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [armed]);

  return (
    <span className="pq-clear" ref={rootRef}>
      {armed ? (
        <>
          <GlassSlideToConfirm
            size="sm"
            className="pq-clear-slide"
            pendingLabel="清空中"
            successLabel="已清空"
            resetAfter={RESET_AFTER}
            onConfirm={() => {
              onClear();
              refocus.current = true;
              setArmed(false);
            }}
          >
            {`滑动以${label}`}
          </GlassSlideToConfirm>
          {/* 说明作用范围：没有弹窗了，这行字就是唯一的「会清掉什么」 */}
          <span className="sr-only">{tip}</span>
        </>
      ) : (
        <GlassButton
          size="sm"
          className="pq-clear-btn"
          type="button"
          disabled={done === 0}
          aria-label={label}
          title={tip}
          onClick={() => {
            refocus.current = true;
            setArmed(true);
          }}
        >
          {label}
        </GlassButton>
      )}
    </span>
  );
}
