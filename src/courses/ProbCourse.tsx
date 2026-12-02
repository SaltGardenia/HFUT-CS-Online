import CourseShell, { type CourseExtraPage } from '../components/course/CourseShell';
import ProbabilityFormulaBook from '../components/course/ProbabilityFormulaBook';
import { probConfig } from '../content/prob/config';

/** 概率论公式手册作为在线练习区的辅助页面，与题库共用课程导航。 */
const extras: CourseExtraPage[] = [
  {
    path: 'practice/formulas',
    routePath: 'practice/formulas',
    full: '公式手册',
    short: '公式',
    tip: '概率论与数理统计 · 六章公式速查',
    navNo: '式',
    navLabel: '公式手册',
    fullWidth: true,
    element: <ProbabilityFormulaBook />,
  },
];

export default function ProbCourse() {
  return <CourseShell config={probConfig} extras={extras} />;
}
