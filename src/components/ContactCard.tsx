import { useEffect, useRef, useState } from 'react';
import { IconCheck } from './icons';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from './liquid-glass';

const CONTACTS = [
  { key: 'QQ', value: '1591827747' },
  { key: '邮箱', value: 'saltgardenia@gmail.com' },
] as const;

/** 剪贴板写入：优先 async API，非安全上下文回落 execCommand */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

interface Props {
  open: boolean;
  onClose: () => void;
}

/** 联系作者信息卡片：点条目复制到剪贴板，Esc / 点遮罩 / 关闭按钮退出 */
export default function ContactCard({ open, onClose }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (key: string, value: string) => {
    if (await copyText(value)) {
      setCopied(key);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 1600);
    }
  };

  return (
    <GlassDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <GlassDialogContent>
        <GlassDialogTitle>联系作者</GlassDialogTitle>
        <GlassDialogDescription>反馈 bug，贡献资料，勘误</GlassDialogDescription>
        {CONTACTS.map(({ key, value }) => (
          <button
            key={key}
            type="button"
            className="contact-row"
            onClick={() => copy(key, value)}
            aria-label={`复制${key} ${value}`}
          >
            <span className="contact-key">{key}</span>
            <span className="contact-val">{value}</span>
            <span className={`contact-copy${copied === key ? ' done' : ''}`} aria-live="polite">
              {copied === key ? (
                <>
                  <IconCheck size={13} /> 已复制
                </>
              ) : (
                '复制'
              )}
            </span>
          </button>
        ))}
        <GlassDialogFooter>
          <GlassDialogClose>关闭</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
