import { useState } from 'react';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger, GlassButton } from '../liquid-glass';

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

/**
 * 「清空进度」按钮 + 全站玻璃确认层。
 * 各课程练习页统一用它：作用域由调用方决定（本卷 / 本章 / 本课全部），
 * 样式与交互（Esc / 遮罩 / 焦点陷阱 / 关闭钮）只在这里维护一份。
 *
 * 改用液态玻璃的 GlassDialog（alert 形态）：Esc、点击层外、焦点陷阱、
 * top-layer 与 ARIA 全部交给 UI SDK，不必再手写 keydown 监听或 portal。
 */
export default function ClearProgress({ done, onClear, tip, label = '清空进度' }: ClearProgressProps) {
  const [open, setOpen] = useState(false);

  return (
    <GlassDialog alert open={open} onOpenChange={setOpen}>
      <GlassDialogTrigger asChild>
        <GlassButton size="sm" className="pq-danger" type="button" disabled={done === 0}>
          {label}
        </GlassButton>
      </GlassDialogTrigger>
      <GlassDialogContent>
        <GlassDialogTitle>{label}</GlassDialogTitle>
        <GlassDialogDescription>{tip}</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose>取消</GlassDialogClose>
          <GlassDialogClose
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onClear();
            }}
          >
            清空
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
