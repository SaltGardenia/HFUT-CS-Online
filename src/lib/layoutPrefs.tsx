import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * 课程页两侧边栏的显示状态。
 *
 * 左栏（NavRail）用来在课程内翻页，右栏（TocRail）是本页内容目录；
 * 两者各自独立，可以分别收起，把宽度让给正文。
 * 与主题一样属于「设备上的界面偏好」：只存 localStorage，不参与账号云同步
 * （同步范围见 src/lib/sync/keys.ts，那里只登记用户数据）。
 */

export type RailState = 'shown' | 'hidden';

export const NAV_RAIL_KEY = 'hb-ui-nav-rail';
export const TOC_RAIL_KEY = 'hb-ui-toc-rail';

function readRail(key: string, fallback: RailState): RailState {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'shown' || saved === 'hidden') return saved;
  } catch {
    /* localStorage 不可用（隐私模式）：退回默认 */
  }
  return fallback;
}

function writeRail(key: string, value: RailState) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

/** 两栏在 <html> 上的 data 属性名：样式用它决定网格列宽 */
export const NAV_RAIL_ATTR = 'navRail';
export const TOC_RAIL_ATTR = 'tocRail';

interface LayoutPrefsCtx {
  navRail: RailState;
  tocRail: RailState;
  toggleNavRail: () => void;
  toggleTocRail: () => void;
}

const Ctx = createContext<LayoutPrefsCtx>({
  navRail: 'shown',
  tocRail: 'shown',
  toggleNavRail: () => {},
  toggleTocRail: () => {},
});

export function LayoutPrefsProvider({ children }: { children: ReactNode }) {
  const [navRail, setNavRail] = useState<RailState>(() => readRail(NAV_RAIL_KEY, 'shown'));
  const [tocRail, setTocRail] = useState<RailState>(() => readRail(TOC_RAIL_KEY, 'shown'));

  // 属性写在 documentElement 上：页面切换时不会随课程壳卸载而丢失
  useEffect(() => {
    document.documentElement.dataset[NAV_RAIL_ATTR] = navRail;
    writeRail(NAV_RAIL_KEY, navRail);
  }, [navRail]);

  useEffect(() => {
    document.documentElement.dataset[TOC_RAIL_ATTR] = tocRail;
    writeRail(TOC_RAIL_KEY, tocRail);
  }, [tocRail]);

  const value: LayoutPrefsCtx = {
    navRail,
    tocRail,
    toggleNavRail: () => setNavRail((v) => (v === 'shown' ? 'hidden' : 'shown')),
    toggleTocRail: () => setTocRail((v) => (v === 'shown' ? 'hidden' : 'shown')),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLayoutPrefs = () => useContext(Ctx);
