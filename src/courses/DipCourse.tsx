import CourseShell from './CourseShell';
import { dipSpec } from '../content/courses/dip';

/**
 * 「数字图像处理」课程根组件 —— 挂在 /dip/* 下。
 * 课程数据（六讲精讲）独立成包，经 App 懒加载进入；布局、章节页、附件页与
 * 其它课程共用同一个 CourseShell，不在本文件重复导航与路由逻辑。
 */
export default function DipCourse() {
  return <CourseShell spec={dipSpec} />;
}
