import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import type { TocEntry } from '../content/types';
import { useToc } from '../lib/toc';
import { decodeEntities } from '../lib/text';
import SearchBox, { useSearchSource } from './SearchBox';

export interface DeckMetaLite {
  id: string;
  no: string;
  title: string;
}

/** 抽屉「全站导航」里的一个条目 */
export interface NavEntry {
  to: string;
  /** 行首徽章（◎ / 讲次序号 / 练） */
  no: string;
  label: string;
  active: boolean;
  /** 讲次/章节 key → li[data-deck]（行首徽章按讲次取色） */
  deckKey?: string;
  /** 额外标记 → li[data-nav]（如 practice 行的样式钩子） */
  navKey?: string;
}

/* ------------------------------------------------------------ 目录分组折叠 */
interface TocGroup {
  /** 组头（level 2）的 id；若开头没有 level 2，用首项自身 */
  id: string;
  text: string;
  /** 组头自己的条目（level 2），孤立项时为 null */
  head: TocEntry | null;
  children: TocEntry[];
}

function buildGroups(toc: TocEntry[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const e of toc) {
    if (e.level === 2) groups.push({ id: e.id, text: e.text, head: e, children: [] });
    else if (groups.length) groups[groups.length - 1].children.push(e);
    else groups.push({ id: e.id, text: e.text, head: null, children: [] });
  }
  return groups;
}

function TocGroupItem({
  group,
  activeId,
  onJump,
}: {
  group: TocGroup;
  activeId: string | null;
  onJump: (id: string) => void;
}) {
  const childActive = group.children.some((c) => c.id === activeId);
  const headActive = group.head?.id === activeId;
  return (
    <li className={childActive || headActive ? 'toc-group has-active' : 'toc-group'}>
      {group.head ? (
        <div className="toc-row">
          <TocLink e={group.head} active={headActive} onJump={onJump} />
        </div>
      ) : (
        <TocLink e={group.children[0]} active={activeId === group.children[0].id} onJump={onJump} />
      )}
      {group.children.length > 0 && (
        /* 全部展开显示，不提供折叠交互 */
        <ul className="toc toc-sub">
          {group.children.map((c) => (
            <li key={c.id}>
              <TocLink e={c} active={activeId === c.id} onJump={onJump} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** 拆出条目开头的编号前缀（"1." / "3.1" / "1-1"），编号占独立列、折行悬挂对齐 */
const TOC_NO_RE = /^(\d+(?:[.\-]\d+)*[.、．]?)\s*(.+)$/u;

function TocLink({ e, active, onJump }: { e: TocEntry; active: boolean; onJump: (id: string) => void }) {
  const text = decodeEntities(e.text);
  const m = TOC_NO_RE.exec(text);
  const cls = [active ? 'active' : '', e.level === 3 ? 'lvl3' : '', m ? 'has-no' : '']
    .filter(Boolean)
    .join(' ');
  return (
    <a
      href={`#${e.id}`}
      className={cls || undefined}
      onClick={(ev) => {
        ev.preventDefault();
        onJump(e.id);
      }}
    >
      {active && <motion.span layoutId="toc-indicator" className="toc-indicator" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
      {m ? (
        <>
          <span className="toc-no" aria-hidden="true">
            {m[1]}
          </span>
          {m[2]}
        </>
      ) : (
        text
      )}
    </a>
  );
}

/** 侧栏目录：level 2 分组、level 3 全部展开显示，无折叠交互 */
function Toc() {
  const { toc, activeId, jump } = useToc();
  const groups = useMemo(() => buildGroups(toc), [toc]);

  if (toc.length === 0) return null;

  return (
    <>
      <p className="sidebar-h">本页内容</p>
      <ul className="toc">
        {groups.map((g) => (
          <TocGroupItem
            key={g.id}
            group={g}
            activeId={activeId}
            onJump={(id) => jump?.(id)}
          />
        ))}
      </ul>
    </>
  );
}

/* -------------------------------------------------------------- 侧栏主体 */
/** 移动端抽屉内容：全站导航（已迁顶栏中部，窄屏保留在抽屉）+ 本页内容。
 * 导航条目由课程注入；首页条目为所有课程共用，由本组件自带。 */
export function SidebarContent({ nav }: { nav: NavEntry[] }) {
  const { toc } = useToc();
  const location = useLocation();
  return (
    <>
      {/* 窄屏没有侧栏，搜索只能从抽屉进：这里也放一份，和桌面侧栏顶部一致 */}
      <SidebarSearch />
      <p className="sidebar-h">全站导航</p>
      <ul className="site-nav">
        <li>
          <Link to="/" className={location.pathname === '/' ? 'active' : undefined} draggable={false}>
            <span className="nav-no">◎</span>
            课程资料库 · 首页
          </Link>
        </li>
        {nav.map((n) => (
          <li key={n.to} data-deck={n.deckKey} data-nav={n.navKey}>
            <Link to={n.to} className={n.active ? 'active' : undefined} draggable={false}>
              <span className="nav-no">{n.no}</span>
              {decodeEntities(n.label)}
            </Link>
          </li>
        ))}
      </ul>

      {toc.length > 0 && <Toc />}
    </>
  );
}

/** 桌面侧栏：只显示本页内容目录（全站导航由顶栏中部承接，不再首尾相连地每页重复） */
export default function Sidebar() {
  const { toc, activeId } = useToc();
  const navRef = useRef<HTMLElement>(null);
  // 目录是否溢出面板：溢出才启用底部渐隐（CSS .sidebar.overflows），短目录不溶解最后一条
  const [overflows, setOverflows] = useState(false);

  // 内容或面板尺寸变化时重测溢出
  useEffect(() => {
    const box = navRef.current;
    if (!box) return;
    const update = () => setOverflows(box.scrollHeight > box.clientHeight + 2);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, [toc]);

  // active 项滚出视野时，侧栏平滑滚动让它保持可见
  useEffect(() => {
    if (!activeId) return;
    const box = navRef.current;
    const el = box?.querySelector('a.active') as HTMLElement | null;
    if (!box || !el) return;
    // 用视口几何计算（offsetTop 会被 sticky 组头干扰）
    const delta = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (delta < 8 || delta + el.offsetHeight > box.clientHeight - 8) {
      const target = box.scrollTop + delta - box.clientHeight / 2;
      box.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
  }, [activeId]);

  if (toc.length === 0) return null;
  // 搜索与目录是并列的两块，不是包含关系：外层只是把它们竖着排在一起的定位列
  return (
    <div className="sidebar-col">
      <SidebarSearch />
      <nav className={`sidebar material${overflows ? ' overflows' : ''}`} ref={navRef} aria-label="本页内容目录">
        <Toc />
      </nav>
    </div>
  );
}

/** 侧栏列顶部的课程搜索：与目录并列，结果向下长出 */
function SidebarSearch() {
  const source = useSearchSource();
  if (!source) return null;
  return (
    <div className="sidebar-search">
      <SearchBox index={source.index} linkTo={source.linkTo} />
    </div>
  );
}
