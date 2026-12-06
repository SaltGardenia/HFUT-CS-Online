import { lazy, useEffect, useRef, Suspense } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router-dom';
import BackNav from '../../components/BackNav';
import ThemeToggle from '../../components/ThemeToggle';
import AccountButton from '../../components/AccountButton';
import GlobalFullscreenToggle from '../../components/GlobalFullscreenToggle';
import { recordCourseView } from '../../lib/recentCourses';
import { useScrollMemory } from '../../lib/scrollMemory';
import { findQuizCourse } from '../../content/quizbank';
import { useReportHistoryTitle } from '../../lib/navigationHistory';

const QuizHome = lazy(() => import('./QuizHome'));
const QuizBook = lazy(() => import('./QuizBook'));
const QuizDrill = lazy(() => import('./QuizDrill'));
const QuizBrowse = lazy(() => import('./QuizBrowse'));

/**
 * 学习通题库课程页（七门课共用）。
 * 不走课程外壳（无导航栏）：顶栏同占位页——返回胶囊 + 课程名胶囊；主题色沿用题库家族色（data-deck='maogai'）。
 */
export default function QuizCourse() {
  const { slug } = useParams();
  const course = findQuizCourse(slug);
  const location = useLocation();
  const navType = useNavigationType();

  /** 后退键长按的最近记录里显示本页标题 */
  const contentRef = useRef<HTMLDivElement>(null);
  useReportHistoryTitle(contentRef, course?.name);

  // 后退回到总览 / 错题本时恢复原位，而不是跳回顶部。
  // 速览页自己管滚动（内层滚动容器 + 按原题号恢复），关掉整页记忆以免互相打架。
  const browsing = location.pathname.endsWith('/browse');
  useScrollMemory(location, navType);
  useEffect(() => {
    if (browsing) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [browsing]);

  useEffect(() => {
    document.documentElement.dataset.deck = 'maogai';
    if (course) recordCourseView(course.name);
    return () => {
      delete document.documentElement.dataset.deck;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!course) return <Navigate to="/" replace />;

  return (
    <div className="hub-shell mq-shell" ref={contentRef}>
      <header className="hub-topbar">
        {/* 与课程页顶栏一致：两枚返回胶囊 + 课程名胶囊 */}
        <div className="hub-nav-left">
          <BackNav />
          <Link to={`/quiz/${slug}`} className="topbar-ctl nav-pill topbar-title" title={`${course.name} · 学习通题库`}>
            {course.name}
          </Link>
        </div>
        <div className="hub-topbar-right">
          <div className="topbar-ctl nav-pill">
            <GlobalFullscreenToggle />
          </div>
          <div className="topbar-ctl nav-pill">
            <ThemeToggle />
          </div>
          <AccountButton />
        </div>
      </header>
      <Suspense fallback={null}>
        <Routes>
          <Route index element={<QuizHome course={course} />} />
          {/* 旧链接兼容：/quiz/learn|review → 背题排期会话 */}
          <Route path="quiz/:kind" element={<QuizDrill course={course} />} />
          <Route path="drill/:kind" element={<QuizDrill course={course} />} />
          <Route path="browse" element={<QuizBrowse course={course} />} />
          <Route path="book/:kind" element={<QuizBook course={course} />} />
          <Route path="*" element={<Navigate to={`/quiz/${slug}`} replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}
