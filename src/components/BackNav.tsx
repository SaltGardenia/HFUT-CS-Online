import { useLocation, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconArrowUpLeft } from './icons';
import { getHierarchicalParentPath } from '../lib/routeHierarchy';
import { previousHistoryIs, useCanGoBack } from '../lib/navigationHistory';

/**
 * 顶栏左侧并列的两枚返回胶囊（同款样式，行为不同）：
 *
 * - 返回上一级（↰）：按路由层级退到上一层，像手机的返回键；
 * - 后退（←）：像浏览器后退，退回上一步实际停留的页面，滚动位置由各页滚动记忆恢复。
 *
 * 上一步恰好就是上一层时直接退历史，避免把父页面重复压进历史。
 */
export default function BackNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const parent = getHierarchicalParentPath(pathname);
  const canGoBack = useCanGoBack();

  const goUp = () => {
    if (!parent) return;
    if (previousHistoryIs(parent)) navigate(-1);
    else navigate(parent);
  };

  return (
    <>
      <button
        type="button"
        className="topbar-ctl nav-pill topbar-up"
        onClick={goUp}
        disabled={!parent}
        aria-label={parent ? '返回上一级' : '已在站点首页'}
        title={parent ? '返回上一级' : '已在站点首页'}
      >
        <span className="icon-btn">
          <IconArrowUpLeft size={18} />
        </span>
      </button>
      <button
        type="button"
        className="topbar-ctl nav-pill topbar-back"
        onClick={() => navigate(-1)}
        disabled={!canGoBack}
        aria-label="后退到上一步"
        title={canGoBack ? '后退到上一步' : '没有可后退的页面'}
      >
        <span className="icon-btn">
          <IconArrowLeft size={18} />
        </span>
      </button>
    </>
  );
}
