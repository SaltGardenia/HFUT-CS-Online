import { lazy, useEffect, useRef, Suspense } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router-dom';
import BackNav from '../../components/BackNav';
import ThemeToggle from '../../components/ThemeToggle';
import AccountButton from '../../components/AccountButton';
import { GlassButton } from '../../components/liquid-glass';
import GlobalFullscreenToggle from '../../components/GlobalFullscreenToggle';
import { recordCourseView } from '../../lib/recentCourses';
import { useScrollMemory } from '../../lib/scrollMemory';
import { findQuizCourse } from '../../content/quizbank';
import { useReportHistoryTitle } from '../../lib/navigationHistory';

const QuizHome = lazy(() => import('./QuizHome'));
const QuizBook = lazy(() => import('./QuizBook'));
const QuizBrowse = lazy(() => import('./QuizBrowse'));
const QuizSession = lazy(() => import('./QuizSession'));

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
        {/* 与课程页顶栏一致：两枚返回胶囊 + 课程名胶囊（玻璃按钮落在 Link 上）。
            不要再套手写 .nav-pill 外壳，否则玻璃下面会露出第二重胶囊 */}
        <div className="hub-nav-left">
          <BackNav />
          <div className="topbar-glass topbar-title">
            <GlassButton asChild size="sm" material="tinted" title={`${course.name} · 学习通题库`}>
              <Link to={`/quiz/${slug}`} className="topbar-ctl">
                {course.name}
              </Link>
            </GlassButton>
          </div>
        </div>
        <div className="hub-topbar-right">
          <GlobalFullscreenToggle />
          <ThemeToggle />
          <AccountButton />
        </div>
      </header>
      <Suspense fallback={null}>
        <Routes>
          <Route index element={<QuizHome course={course} />} />
          {/* 刷题 / 背题 / 错题攻坚 / 收藏夹会话：独立路由，顶栏返回与后退都能用 */}
          <Route path="session/:mode" element={<QuizSession course={course} />} />
          <Route path="browse" element={<QuizBrowse course={course} />} />
          <Route path="book/:kind" element={<QuizBook course={course} />} />
          <Route path="*" element={<Navigate to={`/quiz/${slug}`} replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}
