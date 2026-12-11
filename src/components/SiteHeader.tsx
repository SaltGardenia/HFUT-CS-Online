import { Link, useLocation } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import ThemeToggle from './ThemeToggle';
import AccountButton from './AccountButton';
import GlobalFullscreenToggle from './GlobalFullscreenToggle';

/** 站点层顶栏 —— 只有首页使用；各课程页面自带导航栏，与本组件无关。 */
export default function SiteHeader() {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  // 品牌胶囊：已在首页时点击等同「回到顶部」（同路由导航本身不会滚动），
  // 从别处进来仍照常导航回首页，由首页自己恢复上次阅读位置。
  // 修饰键 / 中键点击照旧交给浏览器（新标签页打开），不拦截。
  const onBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/') return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <header className="hub-topbar">
      <Link to="/" className="hub-brand nav-pill" onClick={onBrandClick}>
        HFUT-CS-Online
      </Link>
      <div className="hub-topbar-right">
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
