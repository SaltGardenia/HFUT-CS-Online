import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconArrowCornerUpLeft, IconHistory } from './icons';
import { backTargetFor } from '../lib/routeHierarchy';
import { recentHistoryEntries, type HistoryEntry } from '../lib/navigationHistory';
import { GlassButton } from './liquid-glass';
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuTrigger } from './liquid-glass/glass-menu';

/**
 * 顶栏左侧并列的两枚按钮（同款胶囊，图标区分）：
 *
 * - 返回（折回箭头）：按层级退回，不是浏览器后退。课程内任何页面（章节 / 练习 / 附件 /
 *   可视化…）一律回到站点首页，与进来时的顺序无关；站点首页没有可退之处，按钮置灰。
 * - 历史（时钟 + 列表）：点开库的 GlassMenu，列出最近停留过的页面，选一条即回去。
 *
 * 路由一变就收起菜单：列表里的条目已经不一样了。
 */
export default function BackNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  /** 展开时抓一次快照：菜单开着的时候历史不会再变 */
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  const target = backTargetFor(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const openHistory = (next: boolean) => {
    if (next) setEntries(recentHistoryEntries());
    setOpen(next);
  };

  /** 跳回某条历史：按条目序号算步数，一次退到位 */
  const jumpBack = (entry: HistoryEntry) => {
    const steps = recentHistoryEntries().findIndex((c) => c.idx === entry.idx) + 1;
    setOpen(false);
    if (steps > 0) navigate(-steps);
  };

  return (
    <div className="back-nav">
      <GlassButton
        size="sm"
        className="topbar-icon-btn topbar-up"
        onClick={() => target && navigate(target.path)}
        disabled={!target}
        aria-label={target ? `返回：${target.label}` : '已在站点首页'}
        title={target ? `返回：${target.label}` : '已在站点首页'}
        icon={<IconArrowCornerUpLeft size={18} />}
      />

      <GlassMenu open={open} onOpenChange={openHistory}>
        <GlassMenuTrigger aria-label="最近查看" title="最近查看" className="topbar-icon-btn topbar-history">
          <IconHistory size={18} />
        </GlassMenuTrigger>
        <GlassMenuContent align="start" className="history-menu-glass">
          {entries.length === 0 && <p className="history-empty">还没有浏览记录</p>}
          {entries.map((entry, i) => (
            <GlassMenuItem
              key={`${entry.idx}-${entry.path}`}
              onSelect={() => jumpBack(entry)}
              title={entry.title || entry.path}
              className={`history-item${i === 0 ? ' nearest' : ''}`}
            >
              <span className="history-item-title">{entry.title || entry.path}</span>
              {i === 0 && <span className="history-item-tag">上一步</span>}
            </GlassMenuItem>
          ))}
          <GlassMenuSeparator />
          <GlassMenuItem onSelect={() => navigate('/')} className="history-item">
            <span className="history-item-title">回到站点首页</span>
          </GlassMenuItem>
        </GlassMenuContent>
      </GlassMenu>
    </div>
  );
}
