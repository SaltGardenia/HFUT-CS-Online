import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUIZ_KINDS, QUIZ_KIND_WEIGHTS } from '../../content/quizbank/consts';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import {
  useQuizState,
  countsOf,
  resetQuizState,
  GROUP_SIZE_PRESETS,
  GROUP_SIZE_MIN,
  GROUP_SIZE_MAX,
  useQuizGroupSize,
  writeGroupSize,
  useSkipFill,
  writeSkipFill,
  studyBank,
  type QuizGroupMode,
} from '../../lib/maoquiz';
import { useCourseQMarks } from '../../lib/sync';
import ClearProgress from '../../components/practice/ClearProgress';
import { IconArrowRight } from '../../components/icons';

const DAY = 86_400_000;
/** 到期曲线展示的天数（含今天） */
const FORECAST_DAYS = 14;

/** 大数字统计块 */
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="mq-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

/** 学习 / 复习各自的每组题数：预设胶囊 + 自定义输入 */
function GroupSizeField({ mode, title }: { mode: QuizGroupMode; title: string }) {
  const size = useQuizGroupSize(mode);
  const [text, setText] = useState(() => String(size));

  // 预设按钮改动后同步输入框；正在输入的自定义值不受影响（提交时才写回）
  useEffect(() => setText(String(size)), [size]);

  const apply = () => {
    if (!text.trim()) {
      setText(String(size));
      return;
    }
    setText(String(writeGroupSize(mode, Number(text))));
  };
  const presetActive = (GROUP_SIZE_PRESETS as readonly number[]).includes(size);

  return (
    <div className="mq-group-half">
      <span className="mq-group-title">{title}</span>
      <div className="mq-group-row" role="group" aria-label={`${title}每组题数`}>
        {GROUP_SIZE_PRESETS.map((n) => (
          <button
            key={n}
            type="button"
            className="mq-group-btn"
            aria-pressed={size === n}
            onClick={() => setText(String(writeGroupSize(mode, n)))}
          >
            {n} 题
          </button>
        ))}
        <label className="mq-group-custom" data-active={presetActive ? undefined : true}>
          自定义
          <input
            className="mq-group-input"
            type="number"
            inputMode="numeric"
            min={GROUP_SIZE_MIN}
            max={GROUP_SIZE_MAX}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={apply}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                apply();
              }
            }}
            aria-label={`自定义${title}每组题数`}
          />
          题
        </label>
      </div>
    </div>
  );
}

export default function QuizHome({ course }: { course: QuizCourse }) {
  const navigate = useNavigate();
  const state = useQuizState(course.slug);
  const marks = useCourseQMarks(course.slug);
  const skipFill = useSkipFill();
  const [bank, setBank] = useState<QuizQuestion[] | null>(null);

  useEffect(() => {
    let alive = true;
    loadQuizBank(course).then((b) => {
      if (alive) setBank(b);
    });
    return () => {
      alive = false;
    };
  }, [course]);

  const now = Date.now();
  // 学习/复习生效的题库：开着「不学填空题」时统计与队列都不含填空题
  const data = useMemo(() => studyBank(bank ?? [], skipFill), [bank, skipFill]);
  const hasFill = useMemo(() => (bank ?? []).some((q) => q.kind === 'fill'), [bank]);
  const stats = useMemo(() => countsOf(data, state, now), [data, state]); // eslint-disable-line react-hooks/exhaustive-deps

  const bookCount = (kind: 'fav' | 'wrong') => Object.values(marks[kind]).filter((m) => m.on).length;
  const wrongCount = bookCount('wrong');
  const favCount = bookCount('fav');

  // 未来 14 天到期曲线：第 0 天是今天
  const forecast = useMemo(() => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const days = Array.from({ length: FORECAST_DAYS }, (_, i) => ({
      t: start.getTime() + i * DAY,
      n: 0,
    }));
    for (const q of data) {
      const rec = state.cards[q.id];
      if (!rec || rec.st === 0 || rec.st === 3) continue;
      for (const d of days) {
        if (rec.due >= d.t && rec.due < d.t + DAY) {
          d.n += 1;
          break;
        }
      }
    }
    return days;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, state]);

  // 章节进度：按题库中章节首次出现顺序（各课命名不同：导论、第一章、第一讲…）
  const chapters = useMemo(() => {
    const rows: { name: string; total: number; learned: number; graduated: number }[] = [];
    const byName = new Map<string, (typeof rows)[number]>();
    for (const q of data) {
      const key = q.chapter || '未分类';
      let row = byName.get(key);
      if (!row) {
        row = { name: key, total: 0, learned: 0, graduated: 0 };
        byName.set(key, row);
        rows.push(row);
      }
      row.total += 1;
      const rec = state.cards[q.id];
      if (rec && rec.st >= 1) {
        row.learned += 1;
        if (rec.st === 3) row.graduated += 1;
      }
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, state]);

  // 题型进度（已学会 = 至少进入复习阶段）；跳过填空题时不再展示该行
  const kinds = useMemo(
    () =>
      QUIZ_KINDS.filter(({ kind }) => !skipFill || kind !== 'fill').map(({ kind, label }) => {
        const group = data.filter((q) => q.kind === kind);
        const done = group.filter((q) => (state.cards[q.id]?.st ?? 0) >= 1).length;
        return { kind, label, total: group.length, done };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, state, skipFill],
  );
  void QUIZ_KIND_WEIGHTS;

  const peak = Math.max(1, ...forecast.map((d) => d.n));
  const learnable = stats.fresh + stats.learning;
  const dayLabel = (t: number, i: number) => {
    if (i === 0) return '今天';
    if (i === 1) return '明天';
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <main className="mq-main">
      <div className="mq-head">
        <h1>{course.name}</h1>
        <p>学习通题库 · {course.count} 题</p>
      </div>

      {/* 总进度 + 一键清空（与其他课程练习页同款） */}
      <div className="pq-progress">
        <div className="pq-progress-text">
          <span>
            总进度：已学 <b>{stats.learned}</b> / {stats.total || course.count} ·{' '}
            <span className="pq-frag">已掌握 <b>{stats.graduated}</b> 题</span>
          </span>
          <ClearProgress
            done={stats.learned}
            onClear={() => resetQuizState(course.slug)}
            tip={`清空「${course.name}」全部背题进度、复习排期与两本账？`}
          />
        </div>
        <div className="pq-progress-bar" role="progressbar" aria-valuenow={stats.learned} aria-valuemax={stats.total || course.count}>
          <span style={{ width: `${(stats.learned / (stats.total || course.count)) * 100}%` }} />
        </div>
      </div>

      {/* 总览数字 */}
      <div className="mq-stats">
        <Stat label="总题量" value={stats.total} />
        <Stat label="已学" value={stats.learned} />
        <Stat label="待复习" value={stats.due} />
        <Stat label="已掌握" value={stats.graduated} />
      </div>

      {/* 学习设置：每组题数（学习与复习各存一份）+ 不学填空题（全局开关） */}
      <section className="mq-card mq-group-card">
        <h2>学习设置</h2>
        <div className="mq-group-split">
          <GroupSizeField mode="learn" title="学习" />
          <GroupSizeField mode="review" title="复习" />
        </div>
        {hasFill && (
          <button
            type="button"
            role="switch"
            aria-checked={skipFill}
            className="mq-setting-row"
            onClick={() => writeSkipFill(!skipFill)}
          >
            不学填空题
            <span className="mq-switch" aria-hidden="true">
              <i />
            </span>
          </button>
        )}
      </section>

      {/* 四个入口：学习 / 复习 / 错题本 / 收藏本 */}
      <div className="mq-modes">
        <button
          type="button"
          className="mq-mode"
          disabled={learnable === 0}
          onClick={() => navigate(`/quiz/${course.slug}/quiz/learn`)}
        >
          <b>开始学习</b>
          <span>{learnable > 0 ? `背新题 ${stats.fresh} · 学习中 ${stats.learning}` : '全部学会'}</span>
          <IconArrowRight size={16} className="mq-mode-arrow" />
        </button>
        <button
          type="button"
          className="mq-mode"
          disabled={stats.due === 0}
          onClick={() => navigate(`/quiz/${course.slug}/quiz/review`)}
        >
          <b>开始复习</b>
          <span>{stats.due > 0 ? `到期 ${stats.due} 题` : '暂无到期卡'}</span>
          <IconArrowRight size={16} className="mq-mode-arrow" />
        </button>
        <button type="button" className="mq-mode" onClick={() => navigate(`/quiz/${course.slug}/book/wrong`)}>
          <b>错题本</b>
          <span>{wrongCount > 0 ? `${wrongCount} 题待重做` : '还没有错题'}</span>
        </button>
        <button type="button" className="mq-mode" onClick={() => navigate(`/quiz/${course.slug}/book/fav`)}>
          <b>收藏本</b>
          <span>{favCount > 0 ? `${favCount} 题` : '答题时点星标收藏'}</span>
        </button>
      </div>

      {/* 未来 14 天到期曲线 */}
      <section className="mq-card">
        <h2>复习到期（未来 {FORECAST_DAYS} 天）</h2>
        <div className="mq-chart" role="img" aria-label="未来十四天每天到期题数">
          {forecast.map((d, i) => (
            <div key={d.t} className="mq-col">
              <span className="mq-col-n">{d.n > 0 ? d.n : ''}</span>
              <div className="mq-bar-track">
                <div className="mq-bar" style={{ height: `${(d.n / peak) * 100}%` }} data-now={i === 0 || undefined} />
              </div>
              <span className="mq-col-x">{dayLabel(d.t, i)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 章节进度 */}
      <section className="mq-card">
        <h2>章节进度</h2>
        <div className="mq-rows">
          {chapters.map((c) => (
            <div key={c.name} className="mq-row">
              <span className="mq-row-name" title={c.name}>{c.name}</span>
              <div className="mq-row-track">
                <i style={{ width: `${(c.graduated / c.total) * 100}%` }} className="mq-seg-done" />
                <i style={{ width: `${((c.learned - c.graduated) / c.total) * 100}%` }} className="mq-seg-learn" />
              </div>
              <span className="mq-row-n">{c.learned}/{c.total}</span>
            </div>
          ))}
        </div>
        <p className="mq-legend">
          <i className="mq-seg-done" />已掌握 <i className="mq-seg-learn" />学习中 <i className="mq-seg-todo" />未学
        </p>
      </section>

      {/* 题型进度 */}
      <section className="mq-card">
        <h2>题型进度</h2>
        <div className="mq-rows">
          {kinds.map((k) => (
            <div key={k.kind} className="mq-row">
              <span className="mq-row-name">{k.label}</span>
              <div className="mq-row-track">
                <i style={{ width: `${(k.total ? (k.done / k.total) * 100 : 0)}%` }} className="mq-seg-learn" />
              </div>
              <span className="mq-row-n">{k.done}/{k.total}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
