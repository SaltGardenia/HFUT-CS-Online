import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconArrowCornerUpLeft, IconHistory } from './icons';
import { backTargetFor } from '../lib/routeHierarchy';
import { recentHistoryEntries, type HistoryEntry } from '../lib/navigationHistory';
import { GlassButton } from './liquid-glass';

/**
 * 顶栏左侧并列的两枚按钮（同款胶囊，图标区分）：
 *
 * - 返回（折回箭头）：按层级退回，不是浏览器后退。课程内任何页面（章节 / 练习 / 附件 /
 *   可视化…）一律回到站点首页，与进来时的顺序无关；站点首页没有可退之处，按钮置灰。
 * - 历史（时钟 + 列表）：点一下展开最近停留过的页面，选一条即回去。
 *
 * 两枚都是普通 GlassButton，历史的下拉是自绘面板：库的 GlassMenu 打开时会把触发按钮
 * 「变成」菜单（按钮本身隐藏），而这里要按钮常驻、面板在下方展开，两者共存。
 * 点按钮开合，点外面 / Esc / 选中条目都收起。
 *
 * 路由一变就收起：列表里的条目已经不一样了。
 */
export default function BackNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  /** 展开时抓一次快照：面板开着的时候历史不会再变 */
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  const target = backTargetFor(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // 点外面 / Esc 收起
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleHistory = () => {
    setOpen((was) => {
      if (!was) setEntries(recentHistoryEntries());
      return !was;
    });
  };

  /** 跳回某条历史：按条目序号算步数，一次退到位 */
  const jumpBack = (entry: HistoryEntry) => {
    const steps = recentHistoryEntries().findIndex((c) => c.idx === entry.idx) + 1;
    setOpen(false);
    if (steps > 0) navigate(-steps);
  };

  return (
    <div className="back-nav" ref={wrapRef}>
      <GlassButton
        size="sm"
        className="topbar-icon-btn topbar-up"
        onClick={() => target && navigate(target.path)}
        disabled={!target}
        aria-label={target ? `返回：${target.label}` : '已在站点首页'}
        title={target ? `返回：${target.label}` : '已在站点首页'}
        icon={<IconArrowCornerUpLeft size={18} />}
      />

      <GlassButton
        type="button"
        size="sm"
        className="topbar-icon-btn topbar-history"
        aria-label="最近查看"
        title="最近查看"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={toggleHistory}
        icon={<IconHistory size={18} />}
      />

      {open && (
        <div className="history-menu" role="menu" aria-label="最近查看">
          {entries.length === 0 && <p className="history-empty">还没有浏览记录</p>}
          {entries.map((entry, i) => (
            <button
              key={`${entry.idx}-${entry.path}`}
              type="button"
              role="menuitem"
              title={entry.title || entry.path}
              className={`history-item${i === 0 ? ' nearest' : ''}`}
              onClick={() => jumpBack(entry)}
            >
              <span className="history-item-title">{entry.title || entry.path}</span>
              {i === 0 && <span className="history-item-tag">上一步</span>}
            </button>
          ))}
          <div className="history-sep" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="history-item"
            onClick={() => {
              setOpen(false);
              navigate('/');
            }}
          >
            <span className="history-item-title">回到站点首页</span>
          </button>
        </div>
      )}
    </div>
  );
}
