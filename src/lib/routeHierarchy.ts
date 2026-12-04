import { findCourseByBase } from '../courses/registry';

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
