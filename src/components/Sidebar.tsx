import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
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
      data-toc-target={e.id}
      onClick={(ev) => {
        ev.preventDefault();
        onJump(e.id);
      }}
    >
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

  // 右栏单指示条：与顶栏 / 左栏同构——一条绝对定位元素，位置由实测 rect 写入
  // transform。不再用 layoutId 跨条目迁移，因此不会与侧栏的 smooth 滚动各自为政、
  // 在滚动途中「先飞过去再追上」。
  const listRef = useRef<HTMLUListElement | null>(null);
  const [pillBox, setPillBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  // 测量函数：rect 差值**不加 scrollTop**——指示条与条目同在 .toc 内、一起滚动，
  // 再加一次滚动量会把侧栏的 smooth 滚动算两遍，滚动途中指示条就会明显偏离。
  const measureRef = useRef<(() => void) | null>(null);
  measureRef.current = () => {
    const list = listRef.current;
    if (!list) return;
    const target = activeId
      ? [...list.querySelectorAll<HTMLElement>('[data-toc-target]')].find((el) => el.dataset.tocTarget === activeId)
      : null;
    if (!target) {
      setPillBox(null);
      return;
    }
    const lr = list.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const box = {
      top: tr.top - lr.top + 5,
      left: tr.left - lr.left + 3,
      width: 3,
      height: Math.max(0, tr.height - 10),
    };
    setPillBox((prev) =>
      prev && prev.top === box.top && prev.left === box.left && prev.height === box.height ? prev : box,
    );
  };

  useLayoutEffect(() => {
    measureRef.current?.();
  });

  // 侧栏容器自身滚动（自动把当前项滚进视野）时同步复测，跟随滚动而非事后追赶
  useEffect(() => {
    const list = listRef.current;
    const scroller = list?.closest<HTMLElement>('.toc-rail-body');
    if (!scroller) return;
    const onScroll = () => measureRef.current?.();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  if (toc.length === 0) return null;

  return (
    <>
      <p className="sidebar-h">本页内容</p>
      <ul className="toc" ref={listRef}>
        {/* 右栏唯一一条指示器：由 pillBox 定位，无目标时隐藏 */}
        <li
          className="toc-indicator"
          aria-hidden="true"
          data-toc-for={activeId ?? undefined}
          style={{
            opacity: pillBox ? 1 : 0,
            width: pillBox ? pillBox.width : 0,
            height: pillBox ? pillBox.height : 0,
            transform: pillBox ? `translate(${pillBox.left}px, ${pillBox.top}px)` : undefined,
            // 右栏指示条由滚动驱动，位置每帧都在变；任何过渡都会让它在滚动中「落后一截」。
            // 因此只给透明度做过渡，位置直接跟手。
            transition: 'opacity 120ms linear',
          }}
        />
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
        {collapsed ? <IconChevronLeft size={16} /> : <IconChevronRight size={16} />}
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
/**
 * 纵向列表里的一个导航项。
 *
 * 指示器不在页签内部渲染：全场只有一枚绝对定位的 `.deck-tab-pill`，挂在 `<nav>` 上，
 * 由 NavRail 实测「当前应高亮的页签」的位置后用 transform 平移过去。页签只负责
 * 用 `data-pill-target` 标出自己可以被测量，以及用 `has-pill` 把文字换成主色。
 * 这样指示器在物理上只有一个元素，hover / 翻页都不会在旧位置残留第二枚。
 */
function RailItem({
  tab,
  hasPill,
  onHover,
}: {
  tab: CourseTab;
  hasPill: boolean;
  onHover: (to: string | null) => void;
}) {
  if (!tab.menu) {
    return (
      <Link
        to={tab.to}
        draggable={false}
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}${tab.extra ? ' ' + tab.extra : ''}`}
        data-deck={tab.key ?? undefined}
        data-title={tab.tip}
        data-pill-target={tab.to}
        aria-current={tab.active ? 'page' : undefined}
        onMouseEnter={() => onHover(tab.to)}
      >
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </Link>
    );
  }

  // 单元分组（讲次较多时按单元归拢）：子章节恒常展开，只作展示。
  // 不弹浮层，也不提供收起——左栏是翻页列表，收起只会藏起用户要找的章。
  return (
    <div className="deck-tab-group" data-expanded="true">
      <div
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}`}
        data-title={tab.tip}
        title={tab.tip}
        data-pill-target={tab.to}
      >
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </div>
      <ul className="rail-sublist">
        {tab.menu.map((m: CourseTabMenuItem) => (
          <li key={m.to}>
            <Link
              to={m.to}
              draggable={false}
              title={m.tip}
              className={`rail-subitem${m.active ? ' active' : ''}`}
              aria-current={m.active ? 'page' : undefined}
            >
              {m.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 左栏：知识清单（总目录 + 各章）的翻页导航，顶部带搜索。
 * 在线练习与附件不在这里——它们留在顶栏（见 TopBar）。调用方照旧传完整
 * tabs，这里按路由末段滤掉练习/附件，保持单一数据源。
 *
 * 指示器全场只有一枚：`<nav>` 里一个绝对定位的 `.deck-tab-pill`，默认停在当前页，
 * 鼠标悬浮时跟到悬停项，移出后回到当前页。位置由实测目标页签的
 * getBoundingClientRect 算出，再以 transform 平移过去——不做 unmount/remount 的
 * 跨节点动画，因此旧位置不会残留第二枚。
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

  // 单指示器：位置由目标页签与 nav 的 rect 差值算出，没有目标时隐藏。
  const navRef = useRef<HTMLElement | null>(null);
  const [pillBox, setPillBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const target = pillTo
      ? [...nav.querySelectorAll<HTMLElement>('[data-pill-target]')].find((el) => el.dataset.pillTarget === pillTo)
      : null;
    if (!target) {
      setPillBox(null);
      return;
    }
    // 用两枚 rect 的差值定位：nav 的 offsetParent 不一定是它自己（祖先可能带
    // transform/filter），rect 差值对定位上下文不敏感。
    const nr = nav.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const box = {
      top: tr.top - nr.top + nav.scrollTop,
      left: tr.left - nr.left + nav.scrollLeft,
      width: tr.width,
      height: tr.height,
    };
    setPillBox((prev) =>
      prev && prev.top === box.top && prev.left === box.left && prev.width === box.width && prev.height === box.height
        ? prev
        : box,
    );
  });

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
        {collapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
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
            ref={navRef}
            className="deck-tabs rail-tabs"
            aria-label="课程知识清单"
            onMouseLeave={() => setHoverTo(null)}
          >
            {/* 全场唯一一枚指示器：由 pillBox 定位，无目标时隐藏 */}
            <span
              className="deck-tab-pill"
              aria-hidden="true"
              data-pill-for={pillTo ?? undefined}
              style={{
                opacity: pillBox ? 1 : 0,
                width: pillBox ? pillBox.width : 0,
                height: pillBox ? pillBox.height : 0,
                transform: pillBox ? `translate(${pillBox.left}px, ${pillBox.top}px)` : undefined,
                transition:
                  reduced || !pillBox
                    ? 'opacity 120ms linear'
                    : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), height 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms linear',
              }}
            />
            {tabs.map((t) => (
              <RailItem
                key={t.to}
                tab={t}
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
