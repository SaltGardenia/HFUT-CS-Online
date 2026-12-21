import { describe, expect, it } from 'vitest';
import { backTargetFor, getHierarchicalParentPath } from '../lib/routeHierarchy';

describe('课程路由的层级返回', () => {
  it.each([
    ['/net', '/'],
    ['/net/deck/ch3', '/net'],
    ['/os/chapter/ch2', '/os'],
    ['/net/practice', '/net'],
    ['/net/practice/paper-2024', '/net/practice'],
    ['/net/practice/wrongbook', '/net/practice'],
    ['/net/practice/favorites', '/net/practice'],
    ['/net/attachments', '/net'],
    ['/ds/visual/quick-sort', '/ds/visual'],
    ['/ds/simulator/heap', '/ds/simulator'],
    ['/quiz/maogai', '/'],
    ['/quiz/maogai/quiz/learn', '/quiz/maogai'],
    ['/quiz/maogai/book/wrong', '/quiz/maogai'],
    ['/course/待建设课程', '/'],
    ['/account', '/'],
    ['/account/recover', '/account'],
  ])('%s 的父级是 %s', (path, parent) => {
    expect(getHierarchicalParentPath(path)).toBe(parent);
  });

  it('站点首页没有父级', () => {
    expect(getHierarchicalParentPath('/')).toBeNull();
  });

  it.each([
    // 课程根只会重定向回子页面：返回键必须直接回站点首页，否则点击后被 replace 回原页面
    ['/dscd/attachments', '/'],
    ['/ncd/attachments', '/'],
    ['/java/attachments', '/'],
    ['/ai/practice', '/'],
    ['/nlu/deck/nlu1', '/'],
    ['/bd/deck/bd1', '/'],
    ['/dscd', '/'],
  ])('课程根为重定向占位时 %s 的父级是站点首页 %s', (path, parent) => {
    expect(getHierarchicalParentPath(path)).toBe(parent);
  });
});

describe('顶栏返回目标', () => {
  it.each([
    // 学习通题库：子页先回题库总览（与「结束本组」一致），总览本身回站点首页
    ['/quiz/maogai', '/', '首页'],
    ['/quiz/maogai/session/quiz', '/quiz/maogai', '题库总览'],
    ['/quiz/maogai/session/memorize', '/quiz/maogai', '题库总览'],
    ['/quiz/maogai/browse', '/quiz/maogai', '题库总览'],
    ['/quiz/maogai/book/wrong', '/quiz/maogai', '题库总览'],
  ])('%s 返回 %s（%s）', (path, target, label) => {
    expect(backTargetFor(path)).toEqual({ path: target, label });
  });
});
