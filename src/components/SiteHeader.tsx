import { Link, useLocation } from 'react-router-dom';
import { GlassButton } from './liquid-glass';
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
      {/* 品牌胶囊用库的 GlassButton（玻璃落在 Link 上，导航语义不变）。
          不要再套 .nav-pill：那层手写胶囊会在玻璃下面露出自己的底色与棱线 */}
      <GlassButton asChild size="sm" material="tinted" className="hub-brand-glass">
        <Link to="/" className="hub-brand" draggable={false} onClick={onBrandClick}>
          HFUT-CS-Online
        </Link>
      </GlassButton>
      <div className="hub-topbar-right">
        <GlobalFullscreenToggle />
        <ThemeToggle />
        <AccountButton />
      </div>
    </header>
  );
}
