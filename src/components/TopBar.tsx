import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { IconMenu } from './icons';
import BackNav from './BackNav';
import ThemeToggle from './ThemeToggle';
import SearchBox, { type SearchIndexItem } from './SearchBox';
import AccountButton from './AccountButton';
import GlobalFullscreenToggle from './GlobalFullscreenToggle';

/** 分组菜单中的一讲/一章 */
export interface CourseTabMenuItem {
  to: string;
  /** 菜单项文案，如「第5讲 流水线基础」 */
  label: string;
  active: boolean;
  tip: string;
}

/** 顶栏中部的一个导航按钮（总目录 / 各讲次·章节 / 在线练习） */
export interface CourseTab {
  to: string;
  /** 宽屏显示文案，如「第1讲」 */
  full: string;
  /** 窄屏显示文案，如「1」 */
  short: string;
  active: boolean;
  /** 讲次/章节 key（用于 data-deck 标记；总目录与练习为 null） */
  key?: string | null;
  /** 悬停提示（完整标题） */
  tip: string;
  extra?: string;
  /** 讲次较多时的单元分组：有值时该按钮渲染为「单元」按钮，悬停/点击弹出讲次菜单 */
  menu?: CourseTabMenuItem[];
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

/** 指示器：全场只有一枚，靠 layoutId 在页签之间滑动 */
function TabPill({ reduced }: { reduced: boolean | null }) {
  return (
    <motion.span
      className="deck-tab-pill"
      layoutId="deck-tab-pill"
      transition={reduced ? { duration: 0 } : { type: 'tween', duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

/** 顶栏中部的课程导航：一项对应一页，线性排列无回环 */
function SiteTabs({ tabs }: { tabs: CourseTab[] }) {
  const reduced = useReducedMotion();
  // 指示器只有一个：默认停在当前页签，鼠标悬浮时跟到悬停的页签，移出导航后滑回当前页签
  const [hoverTo, setHoverTo] = useState<string | null>(null);
  const hovered = hoverTo && tabs.some((t) => t.to === hoverTo) ? hoverTo : null;
  const pillTo = hovered ?? tabs.find((t) => t.active)?.to ?? null;

  return (
    <nav
      className="deck-tabs nav-pill"
      aria-label="课程导航"
      onMouseLeave={() => setHoverTo(null)}
    >
      {tabs.map((t) => {
        // 承载指示器的页签同时用主色高亮文字，保证「一个指示器」而不是「一枚药丸 + 一处高亮」
        const hasPill = pillTo === t.to;
        return t.menu ? (
          <TabGroup
            key={t.to}
            tab={t}
            reduced={reduced}
            hasPill={hasPill}
          />
        ) : (
          <Link
            key={t.to}
            to={t.to}
            // 导航项不是拖拽素材：按下即响应，不进入浏览器原生的「拖出链接」
            draggable={false}
            className={`deck-tab${t.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}${t.extra ? ' ' + t.extra : ''}`}
            data-deck={t.key ?? undefined}
            data-title={t.tip}
            aria-current={t.active ? 'page' : undefined}
            onMouseEnter={() => setHoverTo(t.to)}
          >
            {hasPill && <TabPill reduced={reduced} />}
            <span className="deck-tab-no">
              <span className="tab-full">{t.full}</span>
              <span className="tab-short">{t.short}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * 单元分组按钮（讲次较多的课程用，替代一长排 tab）。
 *
 * 按钮与下拉互斥、不共存：点一下展开面板，再点一下收起；点面板外、按 Esc、
 * 选中某一讲都收起。按钮本身始终是那个 tab（不换成菜单触发器），选中态与
 * 相邻 tab 一致。
 */
function TabGroup({ tab, reduced, hasPill }: { tab: CourseTab; reduced: boolean | null; hasPill: boolean }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  /** 菜单相对视口的位置：由按钮的位置算出，每次展开或页面变动时重算 */
  const [pos, setPos] = useState<React.CSSProperties>({});
  const menuRef = useRef<HTMLDivElement>(null);

  const place = () => {
    const btn = ref.current?.querySelector<HTMLElement>('.deck-tab');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    setPos({ left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 8) });
  };

  useEffect(() => {
    if (!open) return;
    place();
    // 顶栏吸顶、横向可滚动：位置要跟着变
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
      // 菜单挂在 body 上，不在 ref 里：把它也算作「里面」，否则点条目会先被关掉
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

  return (
    <div className="deck-tab-group" ref={ref}>
      <button
        type="button"
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        data-title={tab.tip}
        title={tab.tip}
        onClick={() => setOpen((v) => !v)}
      >
        {hasPill && <TabPill reduced={reduced} />}
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </button>
      {/* 下拉挂到 body：导航条为容纳过多 tab 开了 overflow-x:auto，子元素会被裁掉，
          菜单留在里面永远看不见。用 portal + 按钮位置定位，滚动/缩放时重算。 */}
      {open &&
        createPortal(
        <div className="deck-menu" role="menu" aria-label={tab.full} style={pos} ref={menuRef}>
          {tab.menu!.map((m) => (
            <button
              key={m.to}
              type="button"
              role="menuitem"
              // 导航项不是拖拽素材：按下即响应，不进入浏览器原生的「拖出链接」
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
 * 课程顶栏：层级返回 + 历史后退 / 抽屉触发 / 课程名胶囊 + 课程导航 + 搜索与主题切换。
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
      <SiteTabs tabs={tabs} />
      <div className="topbar-right">
        {/* 纯附件/无内容课程（如课程设计）没有可检索的索引，不渲染搜索胶囊 */}
        {searchIndex.length > 0 && (
          <div className="topbar-ctl nav-pill">
            <SearchBox index={searchIndex} linkTo={searchLinkTo} />
          </div>
        )}
        <div className="topbar-ctl nav-pill">
          <GlobalFullscreenToggle />
        </div>
        <div className="topbar-ctl nav-pill">
          <ThemeToggle />
        </div>
        <AccountButton />
      </div>
    </header>
  );
}
