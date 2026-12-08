import { useEffect, useState } from 'react';
import { IconExpand, IconShrink } from './icons';
import { GlassButton } from './liquid-glass';

type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
};
type WebkitElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function currentFullscreenElement(): Element | null {
  const doc = document as WebkitDocument;
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function fullscreenSupported(): boolean {
  const root = document.documentElement as WebkitElement;
  const doc = document as WebkitDocument;
  return Boolean(
    (document.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
    (typeof root.requestFullscreen === 'function' || typeof root.webkitRequestFullscreen === 'function'),
  );
}

/** 全站统一的浏览器全屏入口；挂载在 App 根部，跨课程和路由始终可用。 */
export default function GlobalFullscreenToggle() {
  const [active, setActive] = useState(() => Boolean(currentFullscreenElement()));
  const [error, setError] = useState('');

  useEffect(() => {
    const sync = () => {
      setActive(Boolean(currentFullscreenElement()));
      setError('');
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  const toggle = async () => {
    setError('');
    const doc = document as WebkitDocument;
    const root = document.documentElement as WebkitElement;
    try {
      if (currentFullscreenElement()) {
        const exit = document.exitFullscreen ?? doc.webkitExitFullscreen;
        if (typeof exit === 'function') await exit.call(document);
      } else {
        const request = root.requestFullscreen ?? root.webkitRequestFullscreen;
        if (typeof request === 'function') await request.call(root);
      }
    } catch {
      setError('浏览器未能进入全屏模式，请检查页面权限或浏览器支持情况。');
    }
  };

  const supported = fullscreenSupported();
  const label = active ? '退出全屏' : '进入全屏';

  return (
    <>
      <GlassButton
        size="sm"
        className="topbar-icon-btn global-fullscreen-toggle"
        aria-label={label}
        title={error || (supported ? label : '当前浏览器不支持网页全屏')}
        disabled={!supported}
        onClick={() => void toggle()}
        icon={active ? <IconShrink size={18} /> : <IconExpand size={18} />}
      />
      {error && <span className="sr-only" role="status">{error}</span>}
    </>
  );
}
