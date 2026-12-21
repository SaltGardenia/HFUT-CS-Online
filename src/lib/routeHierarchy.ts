import { findCourseByBase } from '../courses/registry';

/** 顶栏「返回」按钮要去的页面；null 表示已经在站点首页，没有可退之处。 */
export interface BackTarget {
  path: string;
  /** 悬停提示里的名字 */
  label: string;
}

/**
 * 顶栏「返回」（折回箭头）的目标。
 *
 * 课程内的章节 / 练习总览 / 附件都回到站点首页：课程是一个整体入口，它们之间没有
 * 「上一层」的阅读顺序，按浏览记录退会把人带到与意图无关的地方。
 * 但课程内仍有两层子页面：练习试卷、错题本、收藏本都是从「在线练习」总览点进去的，
 * 返回应先回总览，而不是一步跳到首页。
 * 学习通题库同理：刷题会话、速览、错题本等子页先回题库总览（与「结束本组」一致），
 * 题库总览本身再回站点首页。
 * 账号设置与找回密码也是逐层退回的流程。
 */
export function backTargetFor(pathname: string): BackTarget | null {
  const segments = pathname.split(/[?#]/, 1)[0].split('/').filter(Boolean);
  if (segments.length === 0) return null;

  if (segments[0] === 'account' && segments.length > 1) return { path: '/account', label: '账号设置' };
  if (segments[0] === 'quiz') {
    // 题库总览是刷题会话 / 速览 / 错题本的共同父级
    if (segments.length > 2) return { path: '/quiz/' + segments[1], label: '题库总览' };
    return { path: '/', label: '首页' };
  }
  if (segments[0] === 'course') return { path: '/', label: '首页' };
  const course = findCourseByBase('/' + segments[0]);
  if (course) {
    const practiceIndex = `${course.base}/practice`;
    // 试卷 / 错题本 / 收藏本：回到课程的「在线练习」总览（redirectsTo 课程同理，练习页就是它的首页）
    if (segments[1] === 'practice' && segments.length > 2) return { path: practiceIndex, label: '在线练习' };
    return { path: '/', label: '首页' };
  }

  // 其余站点层页面沿用层级判定
  const parent = getHierarchicalParentPath(pathname);
  if (!parent) return null;
  return { path: parent, label: getHierarchicalParentLabel(pathname) ?? '上一级' };
}

/** 层级返回的悬停提示里「上一级」的名字：站点首页叫「首页」，课程根叫课程全名，续接路径叫课程全名·末段 */
export function getHierarchicalParentLabel(pathname: string): string | null {
  const parent = getHierarchicalParentPath(pathname);
  if (!parent) return null;
  const segments = parent.split('/').filter(Boolean);
  if (segments.length === 0) return '首页';
  if (segments[0] === 'account') return '账号设置';
  if (segments[0] === 'quiz') return segments.length === 1 ? '学习通题库' : '题库总览';
  const course = findCourseByBase('/' + segments[0]);
  if (!course) return null;
  if (segments.length === 1) return course.name;
  const rest = segments[segments.length - 1].replace(/[-_]+/g, ' ');
  return `${course.name} · ${rest}`;
}

/**
 * 站点各课程使用统一的层级路由：章节、练习、附件和课程扩展页各有自己的父级。
 * 返回 null 表示站点首页没有父级。
 */
export function getHierarchicalParentPath(pathname: string): string | null {
  const parent = rawParentPath(pathname);
  // 纯附件课 / 单讲课程 / 无课件练习课的课程根只会重定向回子页面（如 /dscd → /dscd/attachments），
  // 指向它等于原地打转，因此这类课程的「上一级」直接落到站点首页。
  if (parent && parent !== '/' && findCourseByBase(parent)?.redirectsTo) return '/';
  return parent;
}

function rawParentPath(pathname: string): string | null {
  const path = pathname.split(/[?#]/, 1)[0] || '/';
  const segments = path.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  // 学习通题库：课程总览是背题、复习和错题本的共同父级。
  if (segments[0] === 'quiz') {
    return segments.length <= 2 ? '/' : '/quiz/' + segments[1];
  }

  // 账号：找回密码是账号设置的子流程；账号设置本身回到站点首页。
  if (segments[0] === 'account') return segments.length === 1 ? '/' : '/account';

  // 未开放课程落地页。
  if (segments[0] === 'course') return '/';
  if (segments.length === 1) return '/';

  const courseBase = '/' + segments[0];
  const section = segments[1];
  if (section === 'deck' || section === 'chapter' || section === 'attachments') return courseBase;
  if (section === 'practice') return segments.length === 2 ? courseBase : courseBase + '/practice';
  if (section === 'visual' || section === 'simulator') {
    return segments.length === 2 ? courseBase : courseBase + '/' + section;
  }

  // 其它课程扩展路由按最近一级路径回退。
  return '/' + segments.slice(0, -1).join('/');
}
