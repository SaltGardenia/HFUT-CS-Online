import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import { gradeCard } from '../../lib/maoquiz';
import { setQMark } from '../../lib/sync/local';
import { useCourseQMarks } from '../../lib/sync';
import {
  MASTERED_KIND,
  readAttempts,
  readPracticeConfig,
  recordAttempt,
} from '../../lib/quizPractice';
import { IconArrowLeft, IconArrowRight } from '../../components/icons';
import QuestionCard from './QuestionCard';

export interface PracticeStart {
  mode: PracticeMode;
  /** 本次要练的题（进会话时固化；「再练一组」重新选） */
  ids: string[];
}

import type { PracticeMode } from '../../lib/quizPractice';

export type { PracticeMode };

/** 会话标题里显示的玩法名 */
const MODE_LABEL: Record<PracticeMode, string> = {
  quiz: '刷题',
  memorize: '背题',
  mistakes: '错题攻坚',
  favorites: '收藏夹',
};

/** 每题最终结果（结算页统计） */
type Result = 'correct' | 'wrong';

interface Props {
  course: QuizCourse;
}

/**
 * 刷题会话页（刷题 / 背题 / 错题攻坚 / 收藏夹共用，对齐 Qbank 的答题界面）：
 *   - 刷题：逐题作答，判分后点「下一题」；
 *   - 背题：挂载即展示答案，点「记住了，下一题」；
 *   - 作答都写回：调度账（maoquiz）、三本账（错题自动入/出、收藏、掌握）、作答统计；
 *   - 键盘：1–8 / A–H 选择、空格或 F 看答案、空格 / Enter 下一题、← / → 翻题。
 */
/**
 * 会话由路由带着走：`/quiz/:slug/session/:mode`，题目 id 放在 history state（{ ids }）。
 * 这样顶栏的「返回上一级」与「后退」都能生效；总览会重新挂载并回到顶部。
 */
const MODE_BY_PARAM: Record<string, PracticeMode> = {
  quiz: 'quiz',
  memorize: 'memorize',
  mistakes: 'mistakes',
  favorites: 'favorites',
};

export default function QuizSession({ course }: Props) {
  const { mode: modeParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const mode = MODE_BY_PARAM[modeParam ?? ''] ?? 'quiz';
  const start = useMemo<PracticeStart | null>(() => {
    const ids = (location.state as { ids?: unknown } | null)?.ids;
    return Array.isArray(ids) && ids.every((x) => typeof x === 'string') && ids.length ? { mode, ids: ids as string[] } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);
  const onExit = () => navigate(`/quiz/${course.slug}`, { replace: true });
  const onRestart = () => navigate(`/quiz/${course.slug}`, { replace: true });
  const onRetryWrong = () => navigate(`/quiz/${course.slug}`, { replace: true });
  const reduced = useReducedMotion();
  const marks = useCourseQMarks(course.slug);
  const [bank, setBank] = useState<QuizQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});

  useEffect(() => {
    let alive = true;
    loadQuizBank(course).then((b) => {
      if (alive) setBank(b);
    });
    return () => {
      alive = false;
    };
  }, [course]);

  // 每次进入新会话都从第一题重新开始，并把页面滚到顶部（上一页可能停在中间）
  useEffect(() => {
    setIdx(0);
    setResults({});
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [start]);

  const byId = useMemo(() => new Map((bank ?? []).map((q) => [q.id, q])), [bank]);
  const queue = useMemo(
    () => (start?.ids ?? []).map((id) => byId.get(id)).filter((q): q is QuizQuestion => !!q),
    [start, byId],
  );
  const ids = start?.ids ?? [];
  const q = queue[idx] ?? null;
  const finished = ids.length > 0 && bank !== null && idx >= ids.length;

  const onGrade = (item: QuizQuestion, good: boolean, usedHint?: boolean) => {
    gradeCard(course.slug, item.id, good, 0, item.kind);
    setResults((prev) => ({ ...prev, [item.id]: good ? 'correct' : 'wrong' }));
    recordAttempt(course.slug, item.id, good, { countMastery: good && !usedHint });
    if (!good) setQMark(course.slug, 'wrong', item.id, true);
    else if (marks.wrong[item.id]?.on) setQMark(course.slug, 'wrong', item.id, false);
  };

  const next = () => setIdx((i) => i + 1);
  const prev = () => setIdx((i) => Math.max(0, i - 1));

  // ← / → 翻题（可编辑元素内与组合键不拦截）
  useEffect(() => {
    if (!q) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!start || ids.length === 0) {
    // 刷新 / 直接打开会话链接时 history state 已经不在了：题目组无法重建，回总览重选
    return (
      <main className="mq-main mq-center">
        <p className="mq-empty">这一组练习已结束（或链接已失效），请回到总览重新选题。</p>
        <Link className="btn" to={`/quiz/${course.slug}`}>返回总览</Link>
      </main>
    );
  }

  if (finished) {
    const values = Object.values(results);
    const right = values.filter((v) => v === 'correct').length;
    const wrong = values.filter((v) => v === 'wrong').length;
    const answered = right + wrong;
    return (
      <main className="mq-main mq-center">
        <h1 className="mq-done-h">{mode === 'memorize' ? '本组背完' : '本组完成'}</h1>
        <p className="mq-done-s">
          {mode === 'memorize'
            ? `本组 ${ids.length} 题`
            : `答对 ${right} · 答错 ${wrong}${answered < ids.length ? ` · 未作答 ${ids.length - answered}` : ''}`}
        </p>
        <div className="mq-modes">
          <button type="button" className="mq-mode" onClick={onRestart}>
            <span className="mq-mode-head">
              <b>再练一组</b>
              <IconArrowRight size={16} />
            </span>
            <span>按当前设置重新选题</span>
          </button>
          {mode !== 'memorize' && (
          <button type="button" className="mq-mode" onClick={onRetryWrong}>
            <span className="mq-mode-head">
              <b>错题攻坚</b>
              <IconArrowRight size={16} />
            </span>
            <span>把本课的错题集中重做</span>
          </button>
          )}
          <button type="button" className="mq-mode" onClick={onExit}>
            <span className="mq-mode-head">
              <IconArrowLeft size={16} />
              <b>返回总览</b>
            </span>
            <span>调整章节、题型与模式</span>
          </button>
        </div>
      </main>
    );
  }

  if (!q) {
    return (
      <main className="mq-main mq-center">
        <p className="mq-empty">题库加载中…</p>
      </main>
    );
  }

  const cfg = readPracticeConfig(course.slug);
  const attempts = readAttempts(course.slug)[q.id]?.n ?? 0;
  const masteredOn = !!marks.mastered[q.id]?.on;

  return (
    <main className={`mq-main mq-session${cfg.plainOptions ? ' mq-plain-options' : ''}`}>
      <div className="mq-top">
        <span className="mq-top-n">
          {MODE_LABEL[mode]} · 第 {idx + 1} / {ids.length} 题
        </span>
        <button type="button" className="mq-quit" onClick={onExit}>
          结束本组
        </button>
      </div>
      <div className="mq-top-bar">
        <i style={{ width: `${ids.length ? (idx / ids.length) * 100 : 0}%` }} />
      </div>

      <motion.div
        key={`${q.id}-${idx}`}
        initial={reduced ? undefined : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <QuestionCard
          key={q.id}
          q={q}
          revealAnswer={mode === 'memorize'}
          onNext={next}
          onGrade={(good, _elapsed, meta) => onGrade(q, good, meta?.usedHint)}
          fav={{
            on: !!marks.fav[q.id]?.on,
            onToggle: () => setQMark(course.slug, 'fav', q.id, !marks.fav[q.id]?.on),
          }}
          mastered={{ on: masteredOn, onToggle: () => setQMark(course.slug, MASTERED_KIND, q.id, !masteredOn) }}
          attempts={attempts}
        />
      </motion.div>
    </main>
  );
}
