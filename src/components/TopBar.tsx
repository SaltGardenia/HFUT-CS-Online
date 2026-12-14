import { Link } from 'react-router-dom';
import { IconMenu, IconList } from './icons';
import BackNav from './BackNav';
import ThemeToggle from './ThemeToggle';
import type { SearchIndexItem } from './SearchBox';
import AccountButton from './AccountButton';
import GlobalFullscreenToggle from './GlobalFullscreenToggle';
import { useLayoutPrefs } from '../lib/layoutPrefs';

/** 分组菜单中的一讲/一章 */
export interface CourseTabMenuItem {
  to: string;
  /** 菜单项文案，如「第5讲 流水线基础」 */
  label: string;
  active: boolean;
  tip: string;
}

/** 课程内的一个导航按钮（总目录 / 各讲次·章节 / 在线练习）：由左栏 NavRail 渲染 */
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
  /**
   * 以下三项由课程壳继续传入，但顶栏本身不再渲染它们：
   * 翻页导航与搜索都已移到左栏（NavRail 接收同一份数据）。
   * 保留字段是为了让 30 余处课程壳的调用形状不变、便于回退。
   */
  tabs: CourseTab[];
  searchIndex: SearchIndexItem[];
  searchLinkTo: (item: SearchIndexItem) => string;
  onOpenSidebar: () => void;
}

/**
 * 课程顶栏：层级返回 + 历史后退 / 抽屉触发 / 课程名胶囊 + 知识清单入口 + 主题切换。
 * 课程内的翻页导航已移到左栏（见 Sidebar.tsx 的 NavRail），搜索也随之下移到左栏顶部；
 * 这里只保留一个「知识清单」入口，点它展开左栏并定位过去。
 * 组件只管布局与样式，具体课程的数据（课程名、导航项）全部由调用方传入。
 */
export default function TopBar({
  courseName,
  courseBase,
  courseTip,
  onOpenSidebar,
}: Props) {
  const { navRail, toggleNavRail } = useLayoutPrefs();

  /** 知识清单 = 左栏那排翻页导航：收起了就先展开，滚动到顶让导航第一项可见 */
  const openNavRail = () => {
    if (navRail === 'hidden') toggleNavRail();
    requestAnimationFrame(() => {
      document.querySelector('.nav-rail-body')?.scrollTo({ top: 0, behavior: 'smooth' });
      document.querySelector<HTMLElement>('.rail-tabs .deck-tab[aria-current="page"]')?.focus();
    });
  };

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
      <button
        type="button"
        className="topbar-ctl nav-pill knowledge-entry"
        aria-controls="nav-rail"
        aria-expanded={navRail !== 'hidden'}
        onClick={openNavRail}
      >
        <span className="icon-btn">
          <IconList size={15} />
        </span>
        知识清单
      </button>
      <div className="topbar-right">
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
