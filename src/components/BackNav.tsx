import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconArrowUpLeft } from './icons';
import { getHierarchicalParentLabel, getHierarchicalParentPath } from '../lib/routeHierarchy';
import {
  canGoBack as historyCanGoBack,
  previousHistoryIs,
  recentHistoryEntries,
  useCanGoBack,
  type HistoryEntry,
} from '../lib/navigationHistory';
import { GlassButton } from './liquid-glass';

/** 后退键按住多久弹出「最近记录」（浏览器的右键/长按菜单语义） */
const HOLD_MS = 500;
/** 触屏按住后浏览器会补发一整套鼠标事件：这段时间里的 mousedown/mouseup 不算点按 */
const SYNTHETIC_MS = 900;

/**
 * 顶栏左侧并列的两枚返回胶囊（同款样式，行为不同）：
 *
 * - 返回上一级（↰）：按路由层级退到上一层，像手机的返回键；
 * - 后退（←）：像浏览器后退，退回上一步实际停留的页面，滚动位置由各页滚动记忆恢复；
 *   按住不放（或用键盘方向键、右键展开）弹出最近几条历史记录，像浏览器长按后退键。
 *
 * 上一步恰好就是上一层时直接退历史，避免把父页面重复压进历史。
 *
 * 后退键按下时先不后退：按住满 HOLD_MS 弹菜单；在那之前松开才算轻按。
 * 一切可能收尾的事件都只兑现一次「抬起」的结局，长按后浏览器补发的 click、
 * 菜单弹开时转场清屏的 click 都不会被误算成后退。
 */
export default function BackNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const parent = getHierarchicalParentPath(pathname);
  const parentLabel = getHierarchicalParentLabel(pathname);
  const canGoBack = useCanGoBack();
  /** 点按/长按是否生效按实时历史判断：长按冒出的系统菜单可能让浏览器整段丢弃本页历史 state */
  const liveCanGoBack = () => (window.history.state ? historyCanGoBack(window.history.state) : false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  /** 正在按住（还没抬起） */
  const pressing = useRef(false);
  /** 已对本次按压的后退结算过（一次按压最多退一步） */
  const settled = useRef(false);
  /** 结尾兜底计时：click 迟迟不到时按松手时的结论结算 */
  const endTimer = useRef<number | undefined>(undefined);
  /** 这次是按在触屏上（长按弹出的菜单等点选，不跟手指走） */
  const touching = useRef(false);
  const touchStartedAt = useRef(0);
  /** 指针仍在后退键上（按住时滑走就取消） */
  const onTrigger = useRef(false);
  /** 右键展开的菜单：右键松开时浏览器还会补一次 click，别让它把菜单关掉或后退 */
  const rightHold = useRef(false);
  /** 菜单是按住弹出来的：这一次按压不再后退 */
  const openedByHold = useRef(false);
  const [menu, setMenu] = useState<{ entries: HistoryEntry[]; left: number } | null>(null);

  const clearHold = () => {
    window.clearTimeout(holdTimer.current);
    holdTimer.current = undefined;
  };

  /** 按本次按压的结论后退，一次按压最多退一步；★ 没有可退的历史就什么也不做 */
  const settleBack = () => {
    if (settled.current) return;
    settled.current = true;
    window.clearTimeout(endTimer.current);
    endTimer.current = undefined;
    if (openedByHold.current) return; // 长按已弹菜单：这一次不再后退
    if (liveCanGoBack()) navigate(-1);
  };

  /** 松手后的收尾兜底：真实浏览器紧接着有 click；再过一阵还没有，就按松手时的结论结算 */
  const settleSoon = () => {
    window.clearTimeout(endTimer.current);
    if (!openedByHold.current) endTimer.current = window.setTimeout(settleBack, 250);
  };

  // 路由一变（含退历史）菜单即收起：列表里的条目已经不一样了
  useEffect(() => {
    setMenu(null);
  }, [pathname]);

  useEffect(() => () => clearHold(), []);

  /** 把菜单摆在后退键正下方，并按视口宽度夹住（胶囊贴左边缘时不会出屏） */
  const placeMenu = (entries: HistoryEntry[]) => {
    // backRef 指向外层容器；实际按钮是它里面的 GlassButton（组件不转发 ref）
    const host = backRef.current;
    const trigger = host?.querySelector<HTMLElement>('[data-glass-host]');
    if (!trigger || !host) return;
    const rect = trigger.getBoundingClientRect();
    const width = host.querySelector<HTMLElement>('.history-menu')?.offsetWidth || 288;
    const viewportLeft = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    setMenu({ entries, left: viewportLeft - host.getBoundingClientRect().left });
  };

  /** 打开最近记录；hang：来自按住（这一次按压不再后退），而不是右键/键盘 */
  const openMenu = (hang: boolean) => {
    clearHold();
    openedByHold.current = hang; // 重渲染后 settleSoon 的兜底也按新结论来
    settled.current = hang;
    window.clearTimeout(endTimer.current);
    endTimer.current = undefined;
    placeMenu(recentHistoryEntries());
  };

  const closeMenu = () => {
    setMenu(null);
    // 菜单收起后就进入「下一次按压」的空白状态
    settled.current = false;
    openedByHold.current = false;
  };

  const goUp = () => {
    if (!parent) return;
    if (previousHistoryIs(parent)) navigate(-1);
    else navigate(parent);
  };

  // 后退键按下：先不后退，看这回是轻按还是长按
  const onBackDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !liveCanGoBack()) return;
    clearHold();
    pressing.current = true;
    openedByHold.current = false;
    settled.current = false;
    window.clearTimeout(endTimer.current);
    onTrigger.current = true;
    touching.current = e.pointerType === 'touch';
    if (touching.current) touchStartedAt.current = Date.now();
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = undefined;
      if (onTrigger.current) openMenu(true);
    }, HOLD_MS);
  };

  // 抬起：结束按压，按键随即会有 click；click 没来（离开页面、被弹窗吃掉）也有兜底
  const onBackUp = () => {
    if (!pressing.current) return;
    pressing.current = false;
    clearHold();
    touching.current = false;
    settleSoon();
  };

  /** 点击：轻按后退；长按已弹菜单的这一次点击不算数 */
  const onBackClick = () => {
    if (rightHold.current) {
      rightHold.current = false;
      return;
    }
    settleBack();
  };

  // 按住时滑走 = 这次不算数
  const onBackLeave = () => {
    if (!pressing.current) return;
    onTrigger.current = false;
    pressing.current = false;
    clearHold();
  };

  const onMenuLeave = () => {
    if (touching.current) return;
    window.setTimeout(() => {
      if (!wrapRef.current?.querySelector('.history-menu:hover')) closeMenu();
    }, 140);
  };

  // 菜单打开期间：Esc 收起，在别处按下收起
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      // 触屏长按后浏览器补发的 mousedown 不是用户在别处按下
      if (e.type === 'mousedown' && touchStartedAt.current && Date.now() - touchStartedAt.current < SYNTHETIC_MS) return;
      closeMenu();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [menu]);

  const jumpBack = (entry: HistoryEntry) => {
    const steps = recentHistoryEntries().findIndex((c) => c.idx === entry.idx) + 1;
    closeMenu();
    if (steps > 0) navigate(-steps);
  };

  return (
    <div className="back-nav" ref={wrapRef}>
      <GlassButton
        size="sm"
        className="topbar-icon-btn topbar-up"
        onClick={goUp}
        disabled={!parent}
        aria-label={parent ? '返回上一级' : '已在站点首页'}
        title={parent ? (parentLabel ? `返回：${parentLabel}` : '返回上一级') : '已在站点首页'}
        icon={<IconArrowUpLeft size={18} />}
      />
      {/* ref 挂在外层：GlassButton 不转发 ref，而菜单定位需要它 */}
      <div className="back-nav-back" ref={backRef}>
        <GlassButton
          size="sm"
          className="topbar-icon-btn topbar-back"
          onClick={onBackClick}
          onPointerDown={onBackDown}
          onPointerUp={onBackUp}
          onPointerCancel={onBackUp}
          onPointerLeave={onBackLeave}
          onContextMenu={(e) => {
            // 右键展开是桌面浏览器的常规手势，按下时立刻展开；触屏长按冒出的右键菜单不认
            e.preventDefault();
            if (touchStartedAt.current && Date.now() - touchStartedAt.current < SYNTHETIC_MS) return;
            if (e.button === 2 && liveCanGoBack()) {
              openMenu(false);
              rightHold.current = true;
            }
          }}
          onKeyDown={(e) => {
            if (!liveCanGoBack()) return;
            if (e.key === 'ArrowDown' || (e.key === 'Enter' && e.altKey)) {
              e.preventDefault();
              openMenu(false);
            }
          }}
          disabled={!canGoBack}
          aria-haspopup="menu"
          aria-expanded={menu ? true : undefined}
          aria-label="后退到上一步"
          title={canGoBack ? '后退：按住查看最近记录' : '没有可后退的页面'}
          icon={<IconArrowLeft size={18} />}
        />

        {menu && (
          <div
            className="history-menu"
            role="menu"
            aria-label="最近查看"
            style={{ left: menu.left }}
            onMouseLeave={onMenuLeave}
          >
            {menu.entries.map((entry, i) => (
              <button
                key={`${entry.idx}-${entry.path}`}
                type="button"
                role="menuitem"
                className={`history-item${i === 0 ? ' nearest' : ''}`}
                onClick={() => jumpBack(entry)}
                title={entry.title || entry.path}
              >
                <span className="history-item-title">{entry.title || entry.path}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
