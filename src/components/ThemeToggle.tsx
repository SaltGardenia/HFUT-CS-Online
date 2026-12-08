import { useTheme } from '../lib/theme';
import { IconMoon, IconSun } from './icons';
import { GlassButton } from './liquid-glass';

/** 亮暗主题切换按钮 —— 全站导航栏统一使用（首页 / 各课程页），保证任何页面都可切主题 */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  // 圆形图标钮沿用库的写法（见 .topbar-icon-btn：正方形宽高 + !px-0，默认 rounded-full 收圆）。
  // 图标单独出现时必须给 aria-label（库文档 Accessibility 一节的要求）。
  return (
    <GlassButton
      size="sm"
      className="topbar-icon-btn"
      onClick={toggle}
      aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
      icon={theme === 'dark' ? <IconSun /> : <IconMoon />}
    />
  );
}
