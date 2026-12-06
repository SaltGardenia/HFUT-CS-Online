import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import { useEffect } from 'react';
import {
  deferOverflow,
  learnQueue,
  readGroupSize,
  readSkipFill,
  studyBank,
  takeGroup,
  takeReviewQueue,
  useQuizState,
} from '../../lib/maoquiz';
import SessionView, { type PracticeStart } from './QuizSession';

/**
 * 背题排期会话（总览「学新题 / 复习到期」或 /quiz/:slug/drill/:kind 直达）：
 * 从调度账取一组，交给刷题会话界面作答；答完「再来一组」按最新账重新取。
 */
export default function QuizDrill({ course }: { course: QuizCourse }) {
  const { kind } = useParams();
  const mode: 'learn' | 'review' = kind === 'review' ? 'review' : 'learn';
  const [round, setRound] = useState(0);
  return (
    <DrillRound
      key={round}
      course={course}
      mode={mode}
      onRestart={() => setRound((r) => r + 1)}
      onExit={() => window.history.back()}
    />
  );
}

/** 一轮背题会话：挂载时从最新的调度账取一组；「再来一组」重挂载即重新取 */
function DrillRound({
  course,
  mode,
  onRestart,
  onExit,
}: {
  course: QuizCourse;
  mode: 'learn' | 'review';
  onRestart: () => void;
  onExit: () => void;
}) {
  const live = useQuizState(course.slug);
  const [start, setStart] = useState<PracticeStart | null>(null);

  useEffect(() => {
    let alive = true;
    loadQuizBank(course).then((raw) => {
      if (!alive) return;
      const bank: QuizQuestion[] = studyBank(raw, readSkipFill());
      // 挂载即取当前调度账快照；答题后的变化留给下一轮
      const state = live;
      if (mode === 'review') {
        const picked = takeReviewQueue(bank, state, Date.now());
        deferOverflow(course.slug, picked.state);
        setStart({ mode: 'quiz', ids: takeGroup(picked.queue, readGroupSize('review')).map((q) => q.id) });
      } else {
        setStart({ mode: 'quiz', ids: takeGroup(learnQueue(bank, state), readGroupSize('learn')).map((q) => q.id) });
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!start) {
    return (
      <main className="mq-main mq-center">
        <p className="mq-empty">题库加载中…</p>
      </main>
    );
  }
  if (start.ids.length === 0) {
    return (
      <main className="mq-main mq-center">
        <p className="mq-empty">{mode === 'review' ? '没有到期的复习卡。' : '新题已背完，学习中的卡也掌握了。'}</p>
        <Link className="btn" to={`/quiz/${course.slug}`}>
          返回总览
        </Link>
      </main>
    );
  }
  return <SessionView course={course} start={start} onRestart={onRestart} onRetryWrong={onRestart} onExit={onExit} />;
}
