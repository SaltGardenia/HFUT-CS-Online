import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconMenu } from './icons';
import BackNav from './BackNav';
import ThemeToggle from './ThemeToggle';
import SearchBox, { type SearchIndexItem } from './SearchBox';
import AccountButton from './AccountButton';
import GlobalFullscreenToggle from './GlobalFullscreenToggle';
import { GlassButton, GlassLens } from './liquid-glass';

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


/** 顶栏中部的课程导航：一项对应一页，线性排列无回环 */
function SiteTabs({ tabs }: { tabs: CourseTab[] }) {
  // 指示器只有一个：默认停在当前页签，鼠标悬浮时跟到悬停的页签，移出导航后滑回当前页签
  const [hoverTo, setHoverTo] = useState<string | null>(null);
  const hovered = hoverTo && tabs.some((t) => t.to === hoverTo) ? hoverTo : null;
  const pillTo = hovered ?? tabs.find((t) => t.active)?.to ?? null;
  // 单元菜单也只有一个：打开一个分组会立即收起其它分组，避免两套菜单同时挂在屏幕上
  const [openTo, setOpenTo] = useState<string | null>(null);
  const setGroupOpen = useCallback((to: string, next: boolean) => {
    setOpenTo((current) => (next ? to : current === to ? null : current));
  }, []);

  return (
    <nav
      className="deck-tabs nav-pill"
      role="tablist"
      aria-label="课程导航"
      onMouseLeave={() => setHoverTo(null)}
    >
      {/* 滑动透镜：液态玻璃的 GlassLens，跟随当前页签/悬停页签滑动。
          选项仍是 <Link>（带 role="tab"），页面间导航语义不变 */}
      <GlassLens value={pillTo ?? ''} />
      {tabs.map((t) => {
        // 承载指示器的页签同时用主色高亮文字，保证「一个指示器」而不是「一枚药丸 + 一处高亮」
        const hasPill = pillTo === t.to;
        return t.menu ? (
          <TabGroup
            key={t.to}
            tab={t}
            hasPill={hasPill}
            open={openTo === t.to}
            onOpenChange={(next) => setGroupOpen(t.to, next)}
            onHover={() => setHoverTo(t.to)}
          />
        ) : (
          <Link
            key={t.to}
            to={t.to}
            role="tab"
            aria-selected={hasPill}
            className={`deck-tab${t.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}${t.extra ? ' ' + t.extra : ''}`}
            data-deck={t.key ?? undefined}
            data-title={t.tip}
            aria-current={t.active ? 'page' : undefined}
            onMouseEnter={() => setHoverTo(t.to)}
          >
            {hasPill && <span aria-hidden className="deck-tab-pill" data-glass-highlight />}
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

/** 单元分组按钮：悬停/点击展开讲次菜单（讲次较多的课程用，替代一长排 tab） */
function TabGroup({
  tab,
  hasPill,
  open,
  onOpenChange,
  onHover,
}: {
  tab: CourseTab;
  hasPill: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onHover: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // 菜单的展开由 SiteTabs 统一持有（同一时刻只允许一个），这里只保留收起宽限期
  const changeRef = useRef(onOpenChange);
  changeRef.current = onOpenChange;
  // 按钮与菜单之间有 8px 间距：鼠标经过时分组会先收到 mouseleave，
  // 立刻收起会让菜单「还没来得及点就没了」——给一段宽限期，进入分组/菜单即取消。
  const closeTimer = useRef<number | null>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openNow = () => {
    cancelClose();
    onHover();
    onOpenChange(true);
  };
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      changeRef.current(false);
    }, 220);
  };

  // 被别的分组顶掉时，取消自己挂起的收起定时器（它的回调只对当前分组生效，留着也无害）
  useEffect(() => {
    if (!open) cancelClose();
  }, [open]);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  // 点击容器外部或按 Esc 收起
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) changeRef.current(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') changeRef.current(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="deck-tab-group"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
    >
      <button
        type="button"
        role="tab"
        aria-selected={hasPill}
        className={`deck-tab${tab.active ? ' active' : ''}${hasPill ? ' has-pill' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        data-title={tab.tip}
        onClick={() => onOpenChange(!open)}
      >
        {hasPill && <span aria-hidden className="deck-tab-pill" data-glass-highlight />}
        <span className="deck-tab-no">
          <span className="tab-full">{tab.full}</span>
          <span className="tab-short">{tab.short}</span>
        </span>
      </button>
      {open && (
        <div className="deck-menu" role="menu" aria-label={tab.full}>
          {tab.menu!.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              role="menuitem"
              className={`deck-menu-item${m.active ? ' active' : ''}`}
              title={m.tip}
              onClick={() => onOpenChange(false)}
            >
              <span className="deck-menu-label">{m.label}</span>
            </Link>
          ))}
        </div>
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
        {/* 抽屉触发：玻璃按钮落在原生 button 上（asChild），保留 aria 与事件 */}
        <div className="topbar-glass">
          <GlassButton asChild size="sm" aria-label="打开目录" onClick={onOpenSidebar}>
            <button type="button" className="topbar-ctl drawer-trigger">
              <span className="icon-btn">
                <IconMenu />
              </span>
            </button>
          </GlassButton>
        </div>
        {/* 课程名胶囊：玻璃按钮落在 Link 上，导航语义不变 */}
        <div className="topbar-glass topbar-title">
          <GlassButton asChild size="sm" material="tinted" title={courseTip}>
            <Link to={courseBase} className="topbar-ctl">
              {courseName}
            </Link>
          </GlassButton>
        </div>
      </div>
      <SiteTabs tabs={tabs} />
      <div className="topbar-right">
        {/* 纯附件/无内容课程（如课程设计）没有可检索的索引，不渲染搜索胶囊 */}
        {searchIndex.length > 0 && (
          <div className="topbar-ctl topbar-glass-plain">
            <SearchBox index={searchIndex} linkTo={searchLinkTo} />
          </div>
        )}
        <GlobalFullscreenToggle />
        <ThemeToggle />
        <AccountButton />
      </div>
    </header>
  );
}
