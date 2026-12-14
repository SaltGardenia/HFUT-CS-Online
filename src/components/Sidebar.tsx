import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { TocEntry } from '../content/types';
import { useToc } from '../lib/toc';
import { decodeEntities } from '../lib/text';
import { useLayoutPrefs } from '../lib/layoutPrefs';
import SearchBox, { type SearchIndexItem } from './SearchBox';
import { IconChevronLeft, IconChevronRight } from './icons';
import type { CourseTab, CourseTabMenuItem } from './TopBar';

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

/** 本页内容目录：level 2 分组、level 3 全部展开显示，无折叠交互 */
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

/* -------------------------------------------------------------- 右侧栏：本页内容 */
/**
 * 右栏：本页内容目录。目录由页面通过 useToc 上报（见 lib/toc.tsx）。
 * 内容为空时不渲染，把列宽让给正文。
 */
export function TocRail() {
  const { toc, activeId } = useToc();
  const { tocRail, toggleTocRail } = useLayoutPrefs();
  const navRef = useRef<HTMLElement>(null);
  const [overflows, setOverflows] = useState(false);

  // 内容或面板尺寸变化时重测溢出（溢出才启用底部渐隐）
  useEffect(() => {
    const box = navRef.current;
    if (!box) return;
    const update = () => setOverflows(box.scrollHeight > box.clientHeight + 2);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, [toc, tocRail]);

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

  // 没有本页目录时不占位（如练习页、附件页）
  if (toc.length === 0) return null;

  const collapsed = tocRail === 'hidden';

  return (
    <aside className="toc-rail" data-collapsed={collapsed ? 'true' : undefined}>
      {/* 折叠按钮必须留在被隐藏的容器之外：否则收起后按钮一起消失，再也点不回来 */}
      <button
        type="button"
        className="rail-toggle"
        aria-label={collapsed ? '显示本页内容' : '隐藏本页内容'}
        aria-expanded={!collapsed}
        data-rail-toggle="toc"
        onClick={toggleTocRail}
      >
        {collapsed ? <IconChevronLeft size={14} /> : <IconChevronRight size={14} />}
      </button>
      {!collapsed && (
        <nav
          className={`sidebar material toc-rail-body${overflows ? ' overflows' : ''}`}
          ref={navRef}
          aria-label="本页内容目录"
        >
          <Toc />
        </nav>
      )}
    </aside>
  );
}

/* -------------------------------------------------------------- 左侧栏：翻页导航 */
/** 纵向列表里的一个导航项，沿用顶栏页签的指示器（layoutId 单枚药丸） */
function RailItem({
  tab,
  reduced,
  hasPill,
  onHover,
}: {
  tab: CourseTab;
  reduced: boolean | null;
  hasPill: boolean;
  onHover: (to: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const place = () => {
    const btn = ref.current?.querySelector<HTMLElement>('.deck-tab');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    setPos({ left: Math.round(r.right + 8), top: Math.round(r.top) });
  };

  useEffect(() => {
    if (!open) return;
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  // 点外面 / Esc 收起
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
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

  const pick = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const pill = hasPill && (
    <motion.span
      className="deck-tab-pill"
      layoutId="deck-tab-pill"
      transition={reduced ? { duration: 0 } : { type: 'tween', duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    />
  );

  if (!tab.menu) {
    return (
      <Link
        to={tab.to}
        draggable={false}
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}${tab.extra ? ' ' + tab.extra : ''}`}
        data-deck={tab.key ?? undefined}
        data-title={tab.tip}
        aria-current={tab.active ? 'page' : undefined}
        onMouseEnter={() => onHover(tab.to)}
      >
        {pill}
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </Link>
    );
  }

  return (
    <div className="deck-tab-group" ref={ref}>
      <button
        type="button"
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        data-title={tab.tip}
        title={tab.tip}
        onMouseEnter={() => onHover(tab.to)}
        onClick={() => setOpen((v) => !v)}
      >
        {pill}
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </button>
      {/* 菜单挂到 body：侧栏开了 overflow 滚动，子元素会被裁掉 */}
      {open &&
        createPortal(
          <div className="deck-menu rail-menu" role="menu" aria-label={tab.full} style={pos} ref={menuRef}>
            {tab.menu.map((m: CourseTabMenuItem) => (
              <button
                key={m.to}
                type="button"
                role="menuitem"
                draggable={false}
                title={m.tip}
                className={`deck-menu-item${m.active ? ' active' : ''}`}
                aria-current={m.active ? 'page' : undefined}
                onClick={() => pick(m.to)}
              >
                <span className="deck-menu-label">{m.label}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * 左栏：课程内翻页导航（总目录 / 各章 / 扩展页 / 练习 / 附件），顶部带搜索。
 * 指示器全场只有一枚：默认停在当前页，鼠标悬浮时跟到悬停项，移出后滑回。
 */
/**
 * 左栏：知识清单（总目录 + 各章）的翻页导航，顶部带搜索。
 * 在线练习与附件不在这里——它们留在顶栏（见 TopBar）。调用方照旧传完整
 * tabs，这里按路由末段滤掉练习/附件，保持单一数据源。
 * 指示器全场只有一枚：默认停在当前页，鼠标悬浮时跟到悬停项，移出后滑回。
 */
export function NavRail({ tabs: allTabs, searchIndex, searchLinkTo }: {
  tabs: CourseTab[];
  searchIndex?: SearchIndexItem[];
  searchLinkTo?: (item: SearchIndexItem) => string;
}) {
  const reduced = useReducedMotion();
  const { navRail, toggleNavRail } = useLayoutPrefs();
  const tabs = allTabs.filter((t) => !/\/(practice|attachments)$/.test(t.to));
  const [hoverTo, setHoverTo] = useState<string | null>(null);
  const hovered = hoverTo && tabs.some((t) => t.to === hoverTo) ? hoverTo : null;
  const pillTo = hovered ?? tabs.find((t) => t.active)?.to ?? null;
  const showSearch = Boolean(searchIndex?.length && searchLinkTo);

  const collapsed = navRail === 'hidden';

  return (
    <aside className="nav-rail" id="nav-rail" data-collapsed={collapsed ? 'true' : undefined}>
      {/* 折叠按钮必须留在被隐藏的容器之外：否则收起后按钮一起消失，再也点不回来 */}
      <button
        type="button"
        className="rail-toggle"
        aria-label={collapsed ? '显示知识清单' : '隐藏知识清单'}
        aria-expanded={!collapsed}
        data-rail-toggle="nav"
        onClick={toggleNavRail}
      >
        {collapsed ? <IconChevronRight size={14} /> : <IconChevronLeft size={14} />}
      </button>

      {!collapsed && (
        <div className="nav-rail-body material">
          {showSearch && (
            <div className="nav-rail-search">
              <SearchBox index={searchIndex!} linkTo={searchLinkTo!} />
            </div>
          )}
          <p className="sidebar-h">知识清单</p>
          <nav
            className="deck-tabs rail-tabs"
            aria-label="课程知识清单"
            onMouseLeave={() => setHoverTo(null)}
          >
            {tabs.map((t) => (
              <RailItem
                key={t.to}
                tab={t}
                reduced={reduced}
                hasPill={pillTo === t.to}
                onHover={setHoverTo}
              />
            ))}
          </nav>
        </div>
      )}
    </aside>
  );
}

/* -------------------------------------------------------------- 移动端抽屉内容 */
/** 移动端抽屉内容：全站导航 + 本页内容。 */
export function SidebarContent({ nav }: { nav: NavEntry[] }) {
  const { toc } = useToc();
  const location = useLocation();
  return (
    <>
      <p className="sidebar-h">全站导航</p>
      <ul className="site-nav">
        <li>
          <Link to="/" className={location.pathname === '/' ? 'active' : undefined}>
            <span className="nav-no">◎</span>
            课程资料库 · 首页
          </Link>
        </li>
        {nav.map((n) => (
          <li key={n.to} data-deck={n.deckKey} data-nav={n.navKey}>
            <Link to={n.to} className={n.active ? 'active' : undefined}>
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
