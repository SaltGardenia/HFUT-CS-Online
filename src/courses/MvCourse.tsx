import CourseShell from './CourseShell';
import { mvSpec } from '../content/courses/mv';

/**
 * 「机器视觉」课程根组件 —— 挂在 /mv/* 下。
 * 课程数据（十二讲精讲）独立成包，经 App 懒加载进入；布局、章节页、附件页与
 * 大二下批次共用同一个 CourseShell，不在本文件重复导航与路由逻辑。
 */
export default function MvCourse() {
  return <CourseShell spec={mvSpec} />;
}
