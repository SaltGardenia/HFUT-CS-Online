import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { IconMenu, IconSearch } from './icons';
import BackNav from './BackNav';
import ThemeToggle from './ThemeToggle';
import SearchBox, { type SearchIndexItem } from './SearchBox';
import AccountButton from './AccountButton';
import GlobalFullscreenToggle from './GlobalFullscreenToggle';
import { useLayoutPrefs } from '../lib/layoutPrefs';

/** 不属于知识清单的路由：在线练习 / 附件。它们出现在顶栏，不占左栏。 */
const OUTSIDE_OUTLINE = /\/(practice|attachments)$/;

/** 分组菜单中的一讲/一章 */
export interface CourseTabMenuItem {
  to: string;
  /** 菜单项文案，如「第5讲 流水线基础」 */
  label: string;
  active: boolean;
  tip: string;
}

/** 顶栏中部的一个导航按钮（知识清单 / 在线练习 / 附件） */
export interface CourseTab {
  to: string;
  /** 宽屏显示文案，如「第1讲」 */
  full: string;
  /** 窄屏显示文案，如「1」 */
  short: string;
  active: boolean;
  /** 讲次/章节 key（用于 data-deck 标记；知识清单与练习为 null） */
  key?: string | null;
  /** 悬停提示（完整标题） */
  tip: string;
  extra?: string;
  /** 讲次较多时的单元分组：有值时该按钮渲染为「单元」按钮，悬停/点击弹出讲次菜单 */
  menu?: CourseTabMenuItem[];
  /** 不是路由：点了执行动作（知识清单用它展开左栏），渲染成 button 而不是 link */
  onClick?: () => void;
}

interface Props {
  /** 课程名（左侧胶囊） */
  courseName: string;
  /** 课程根路由（课程名胶囊的跳转目标） */
  courseBase: string;
  /** 课程名胶囊的悬停说明 */
  courseTip: string;
  /** 当前页副标（讲次/章节标题） */
  tabs: CourseTab[];
  /** 搜索索引与条目跳转路由（各课程自行构建） */
  searchIndex: SearchIndexItem[];
  searchLinkTo: (item: SearchIndexItem) => string;
  onOpenSidebar: () => void;
}

/**
 * 顶栏中部的课程入口：知识清单 + 该课有的在线练习 / 附件，线性排列无回环。
 *
 * 指示器与左栏同构：`<nav>` 里一枚绝对定位的 `.deck-tab-pill`，默认停在当前项，
 * 鼠标悬浮时跟到悬停项，移出后回到当前项。位置由实测目标项的
 * getBoundingClientRect 算出再以 transform 平移——不做跨节点动画，旧位置不会残留。
 */
function SiteTabs({ tabs }: { tabs: CourseTab[] }) {
  const [hoverTo, setHoverTo] = useState<string | null>(null);
  const hovered = hoverTo && tabs.some((t) => t.to === hoverTo) ? hoverTo : null;
  const pillTo = hovered ?? tabs.find((t) => t.active)?.to ?? null;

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
    <nav
      ref={navRef}
      className="deck-tabs nav-pill"
      aria-label="课程导航"
      onMouseLeave={() => setHoverTo(null)}
    >
      {/* 全场唯一一枚指示器（顶栏）：由 pillBox 定位，无目标时隐藏 */}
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
            !pillBox
              ? 'opacity 120ms linear'
              : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), height 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms linear',
        }}
      />
      {tabs.map((t) => {
        // 指示器所在的项统一用主色加粗，避免「药丸 + 文字高亮」两处指示
        const tabClass = `deck-tab${pillTo === t.to ? ' has-pill' : ''}`;
        const label = (
          <span className="deck-tab-no">
            <span className="tab-full">{t.full}</span>
            <span className="tab-short">{t.short}</span>
          </span>
        );
        // 知识清单不是路由：它是左栏导航的入口，渲染成同款药丸按钮
        if (t.onClick) {
          return (
            <button
              key={t.to}
              type="button"
              className={tabClass}
              data-title={t.tip}
              data-pill-target={t.to}
              title={t.tip}
              aria-controls="nav-rail"
              onClick={t.onClick}
              onMouseEnter={() => setHoverTo(t.to)}
            >
              {label}
            </button>
          );
        }
        return (
          <Link
            key={t.to}
            to={t.to}
            // 导航项不是拖拽素材：按下即响应，不进入浏览器原生的「拖出链接」
            draggable={false}
            className={tabClass}
            data-deck={t.key ?? undefined}
            data-title={t.tip}
            data-pill-target={t.to}
            aria-current={t.active ? 'page' : undefined}
            onMouseEnter={() => setHoverTo(t.to)}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * 课程顶栏：层级返回 + 历史后退 / 抽屉触发 / 课程名胶囊 + 课程入口 + 搜索与主题切换。
 *
 * 中部沿用原来那排胶囊与单枚滑动指示器，只是内容换成三项：
 * 知识清单 / 在线练习 / 附件。总目录与各章已经移到左栏（NavRail），
 * 「知识清单」就是它的入口——点开展开左栏并把焦点送到当前页签。
 * 课程没有试卷或没有附件时，对应的入口不出现。
 * 组件只管布局与样式，具体课程的数据（课程名、导航项）全部由调用方传入。
 */
export default function TopBar({
  courseName,
  courseBase,
  courseTip,
  tabs,
  searchIndex,
  searchLinkTo,
  onOpenSidebar,
}: Props) {
  const { navRail, toggleNavRail } = useLayoutPrefs();
  const navigate = useNavigate();
  // 手机端搜索面板：只有点那枚放大镜按钮才会打开，桌面 / 平板不出现
  const [searchOpen, setSearchOpen] = useState(false);

  /**
   * 知识清单 = 左栏那排页签，点了就回到清单本身。
   *
   * 之前这里只做「展开左栏 + 当前项闪一下」，在章节页上看着像没反应；
   * 从练习/附件点回来时更糟——两端同为 `.deck-tab`，指示器根本看不出位移。
   * 现在按情况分开处理：
   * 1. 在练习页 / 附件页 → 直接回到课程首页（总目录），再展开左栏；
   * 2. 已在清单内的某一页 → 已在正确位置，展开左栏并让当前项闪一下；
   * 3. 左栏在窄屏不可见 → 改为打开目录抽屉（那是同一份导航的移动端形态）。
   */
  const openNavRail = () => {
    const rail = document.querySelector<HTMLElement>('.nav-rail');
    const railVisible = !!rail && getComputedStyle(rail).display !== 'none';

    // 窄屏（≤1020px）左栏被收进抽屉：交给抽屉来呈现同一份导航
    if (!railVisible && window.innerWidth <= 1020) {
      onOpenSidebar();
      return;
    }

    // 练习页 / 附件页不在知识清单里：回到课程首页，才算真的「来了」
    if (tabs.some((t) => t.active && OUTSIDE_OUTLINE.test(t.to))) {
      navigate(courseBase);
    }

    if (navRail === 'hidden') toggleNavRail();

    requestAnimationFrame(() => {
      const body = document.querySelector<HTMLElement>('.nav-rail-body');
      const current = document.querySelector<HTMLElement>('.rail-tabs .deck-tab[aria-current="page"]');
      body?.scrollTo({ top: 0, behavior: 'smooth' });
      if (!current) return;
      // 短暂的强调态：即便左栏本来就可见、当前项在视野内，也要有反馈
      current.removeAttribute('data-rail-flash');
      void current.offsetWidth; // 重启动画
      current.setAttribute('data-rail-flash', '');
      current.addEventListener('animationend', () => current.removeAttribute('data-rail-flash'), { once: true });
      current.focus({ preventScroll: true });
    });
  };

  // 中部三项：知识清单 + 该课有的练习 / 附件（按原顺序，练习在前）
  const entries: CourseTab[] = [
    {
      to: '__outline',
      full: '知识清单',
      short: '清单',
      // 章节页或课程首页时，知识清单就是"当前所在位置"
      active: !tabs.some((t) => t.active && OUTSIDE_OUTLINE.test(t.to)),
      key: null,
      tip: '知识清单 · 总目录与各章',
      onClick: openNavRail,
    },
    ...tabs.filter((t) => OUTSIDE_OUTLINE.test(t.to)),
  ];

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* 左上角并列两枚胶囊：层级返回（回到上一层）与历史后退（回到上一步） */}
        <BackNav />
        <button
          className="topbar-ctl nav-pill drawer-trigger"
          aria-label="打开目录"
          onClick={onOpenSidebar}
        >
          <span className="icon-btn">
            <IconMenu />
          </span>
        </button>
        {/* 课程名独立胶囊：与返回箭头/搜索等同语言 */}
        <Link to={courseBase} className="topbar-ctl nav-pill topbar-title" title={courseTip} draggable={false}>
          {courseName}
        </Link>
      </div>
      <SiteTabs tabs={entries} />
      <div className="topbar-right">
        {/* 纯附件/无内容课程（如课程设计）没有可检索的索引，什么都不渲染。
            搜索只属于手机端：电脑 / 平板那个搜索框已经在左栏顶部（NavRail），
            顶栏不再重复一份。手机没有左栏，才留这枚按钮，点了打开全屏面板。 */}
        {searchIndex.length > 0 && (
          <button
            type="button"
            className="topbar-ctl nav-pill topbar-search-btn"
            aria-label="搜索"
            aria-controls="mobile-search-panel"
            onClick={() => setSearchOpen(true)}
          >
            <span className="icon-btn">
              <IconSearch size={17} />
            </span>
          </button>
        )}
        <div className="topbar-ctl nav-pill">
          <GlobalFullscreenToggle />
        </div>
        <div className="topbar-ctl nav-pill">
          <ThemeToggle />
        </div>
        <AccountButton />
      </div>
      <MobileSearchPanel
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        searchIndex={searchIndex}
        searchLinkTo={searchLinkTo}
      />
    </header>
  );
}

/**
 * 手机端的搜索面板：点顶栏那枚放大镜按钮后铺满整屏，输入框与结果列表都在里面。
 *
 * 桌面 / 平板（>640px）用的是顶栏里的常驻搜索框，这个面板不出现——两者互斥，
 * 同一个页面里不会既有一枚搜索按钮又有一个搜索框。
 * 面板内的 SearchBox 与顶栏那个是同一个组件，沿用它的索引、跳转与搜索来源记录。
 */
function MobileSearchPanel({
  open,
  onClose,
  searchIndex,
  searchLinkTo,
}: {
  open: boolean;
  onClose: () => void;
  searchIndex: SearchIndexItem[];
  searchLinkTo: (item: SearchIndexItem) => string;
}) {
  const reduced = useReducedMotion();
  // 必须挂到 body：顶栏本身是 sticky + z-index:60 的层叠上下文，面板留在里面
  // 时 z-index:90 只在顶栏内部生效，正文 .page 会盖在结果列表上面（点不到结果）。
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="mobile-search-panel"
          id="mobile-search-panel"
          role="dialog"
          aria-modal="true"
          aria-label="搜索"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.16, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <div className="mobile-search-bar">
            <SearchBox index={searchIndex} linkTo={searchLinkTo} autoFocus onNavigate={onClose} />
            <button type="button" className="mobile-search-cancel" onClick={onClose}>
              取消
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}