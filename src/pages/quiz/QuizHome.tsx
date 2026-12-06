import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUIZ_KINDS } from '../../content/quizbank/consts';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import {
  useQuizState,
  countsOf,
  studyBank,
  resetQuizState,
  useSkipFill,
  writeSkipFill,
  useQuizGroupSize,
  writeGroupSize,
  type QuizGroupMode,
} from '../../lib/maoquiz';
import {
  COUNT_OPTIONS,
  FILTER_OPTIONS,
  MASTER_THRESHOLD_DEFAULT,
  MASTERED_KIND,
  attemptDaysOf,
  bookStatsOf,
  brushedIdsOf,
  chapterListOf,
  clearBook,
  clearAttempts,
  readPracticeConfig,
  selectQuestions,
  shuffleItems,
  takeCount,
  useAttempts,
  useMasterThreshold,
  useQuizBooks,
  useQuizCardMap,
  writeMasterThreshold,
  writePracticeConfig,
  clampThreshold,
  type CountKind,
  type FilterKind,
  type PracticeConfig,
  type PracticeMode,
} from '../../lib/quizPractice';
import { useCourseQMarks } from '../../lib/sync';
import ClearProgress from '../../components/practice/ClearProgress';
import type { PracticeStart } from './QuizSession';
import {
  IconArrowRight,
  IconBook,
  IconCheck,
  IconChevronDown,
  IconQuiz,
  IconSearch,
  IconStar,
  IconX,
} from '../../components/icons';

const DAY = 86_400_000;

/** 练习配置的可编辑副本（总览页控件共用） */
function usePracticeConfig(course: QuizCourse) {
  const [cfg, setCfg] = useState<PracticeConfig>(() => readPracticeConfig(course.slug));
  useEffect(() => setCfg(readPracticeConfig(course.slug)), [course.slug]);
  const update = (patch: Partial<PracticeConfig>) => {
    setCfg((prev) => {
      const next = { ...prev, ...patch };
      writePracticeConfig(course.slug, next);
      return next;
    });
  };
  return [cfg, update] as const;
}

/** 胶囊选项组（数量 / 题型 / 模式 / 阈值共用） */
function PillGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  ariaLabel,
}: {
  label?: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="qh-field">
      {label && <span className="qh-field-label">{label}</span>}
      <div className="qh-pills" role="group" aria-label={ariaLabel}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            className="qh-pill"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 自动掌握阈值：1 / 2 / 3 / 5 遍 + 自定义 */
function ThresholdField() {
  const threshold = useMasterThreshold();
  const [text, setText] = useState(() => String(threshold));
  useEffect(() => setText(String(threshold)), [threshold]);
  const apply = () => {
    if (!text.trim()) {
      setText(String(threshold));
      return;
    }
    setText(String(writeMasterThreshold(Number(text))));
  };
  const presets = [1, 2, 3, 5];
  return (
    <div className="qh-field qh-field-wide">
      <div className="qh-field-head">
        <span className="qh-field-label">自动掌握阈值</span>
        <span className="qh-field-hint">连续答对 {threshold} 遍自动掌握（答错重置）</span>
      </div>
      <div className="qh-pills">
        {presets.map((n) => (
          <button key={n} type="button" className="qh-pill" aria-pressed={threshold === n} onClick={() => writeMasterThreshold(n)}>
            {n === MASTER_THRESHOLD_DEFAULT ? `${n}遍（默认）` : `${n}遍`}
          </button>
        ))}
        <label className="qh-custom" data-active={presets.includes(threshold) ? undefined : true}>
          自定义
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={apply}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                apply();
              }
            }}
            aria-label="自定义自动掌握阈值"
          />
          遍
          {!presets.includes(threshold) && Number(text) !== clampThreshold(Number(text)) && (
            <span className="qh-custom-tip">已收敛到 {clampThreshold(Number(text))}</span>
          )}
        </label>
      </div>
    </div>
  );
}

/** 背题设置：每组题数 + 不学填空题（与背题调度共用全局偏好） */
function StudySettingField({ mode, title }: { mode: QuizGroupMode; title: string }) {
  const size = useQuizGroupSize(mode);
  const [text, setText] = useState(() => String(size));
  useEffect(() => setText(String(size)), [size]);
  const apply = () => {
    if (!text.trim()) {
      setText(String(size));
      return;
    }
    setText(String(writeGroupSize(mode, Number(text))));
  };
  return (
    <div className="qh-field">
      <span className="qh-field-label">{title}每组题数</span>
      <div className="qh-pills">
        {[5, 10, 20].map((n) => (
          <button key={n} type="button" className="qh-pill" aria-pressed={size === n} onClick={() => setText(String(writeGroupSize(mode, n)))}>
            {n} 题
          </button>
        ))}
        <label className="qh-custom" data-active={[5, 10, 20].includes(size) ? undefined : true}>
          自定义
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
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

/** 小条形图：逐日趋势 */
function MiniChart({ days, label }: { days: number[]; label: string }) {
  const peak = Math.max(1, ...days);
  return (
    <div className="qh-chart" role="img" aria-label={label}>
      {days.map((n, i) => (
        <div key={i} className="qh-chart-col" title={`${n} 次`}>
          <i style={{ height: `${(n / peak) * 100}%` }} data-empty={n === 0 ? true : undefined} />
        </div>
      ))}
    </div>
  );
}

export default function QuizHome({ course }: { course: QuizCourse }) {
  const navigate = useNavigate();
  const qstate = useQuizState(course.slug);
  const books = useQuizBooks(course.slug);
  const cards = useQuizCardMap(course.slug);
  const attempts = useAttempts(course.slug);
  const skipFill = useSkipFill();
  const [bank, setBank] = useState<QuizQuestion[] | null>(null);
  const [start, setStart] = useState<PracticeStart | null>(null);
  const [book, setBook] = useState<'wrong' | 'fav'>('wrong');
  const [openChapter, setOpenChapter] = useState(false);
  const [cfg, updateCfg] = usePracticeConfig(course);
  const chapterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    loadQuizBank(course).then((b) => {
      if (alive) setBank(b);
    });
    return () => {
      alive = false;
    };
  }, [course]);

  // 章节下拉：点外面 / Esc 收起
  useEffect(() => {
    if (!openChapter) return;
    const onDown = (e: MouseEvent) => {
      if (!chapterRef.current?.contains(e.target as Node)) setOpenChapter(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenChapter(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [openChapter]);

  const now = Date.now();
  const data = useMemo(() => studyBank(bank ?? [], skipFill), [bank, skipFill]);
  const hasFill = useMemo(() => (bank ?? []).some((q) => q.kind === 'fill' || q.kind === 'essay'), [bank]);
  const stats = useMemo(() => countsOf(data, qstate, now), [data, qstate]); // eslint-disable-line react-hooks/exhaustive-deps
  const chapters = useMemo(() => chapterListOf(data), [data]);
  const facts = useMemo(
    () => ({
      fav: books.fav,
      wrong: books.wrong,
      mastered: books.mastered,
      brushed: brushedIdsOf(cards, attempts),
    }),
    [books, cards, attempts],
  );
  const wrongCount = books.wrong.size;
  const favCount = books.fav.size;
  const masteredCount = books.mastered.size;
  const report = bookStatsOf(attempts);
  const trend = attemptDaysOf(attempts, now, 7);
  const attemptsMarks = useMemo(() => Object.values(attempts).filter((s) => s.n > 0).length, [attempts]);

  // 当前配置能选出多少题（4 个入口按钮显示数量）
  const poolSize = (mode: PracticeMode) => selectQuestions(data, cfg, facts, { mode }).length;
  const quizPool = poolSize('quiz');

  /** 按当前配置选题并进入会话 */
  const begin = (mode: PracticeMode) => {
    const list = selectQuestions(data, cfg, facts, { mode });
    const picked = takeCount(cfg.shuffle ? shuffleItems(list) : list, cfg.count);
    if (!picked.length) return;
    setStart({ mode, ids: picked.map((q) => q.id) });
  };

  const countLabel = (mode: PracticeMode) => {
    const n = poolSize(mode);
    if (mode === 'mistakes') return n > 0 ? `${n} 道错题` : '暂无错题';
    if (mode === 'favorites') return n > 0 ? `${n} 道收藏` : '暂无收藏';
    return `本轮 ${Math.min(n, cfg.count === 'all' ? n : cfg.count)} 题 · 共 ${n} 题`;
  };

  const counts = COUNT_OPTIONS.map((c) => ({ value: c, label: c === 'all' ? '全部' : String(c) }));
  // 开着「不学填空题」时题型筛选也不再给填空 / 简答（与生效题库一致）
  const typeOptions = [
    { value: 'all' as const, label: '全部' },
    ...QUIZ_KINDS.filter((k) => !skipFill || (k.kind !== 'fill' && k.kind !== 'essay')).map((k) => ({ value: k.kind, label: k.label })),
  ];
  const filterLabel = (f: FilterKind) =>
    f === 'all' ? '随机' : FILTER_OPTIONS.find((x) => x.value === f)?.label ?? '全部';

  /* ---------- 进入会话后整页切到刷题界面（不带总览） ---------- */
  if (start) {
    return (
      <SessionView
        course={course}
        start={start}
        onRestart={() => begin(start.mode)}
        onRetryWrong={() => begin('mistakes')}
        onExit={() => setStart(null)}
      />
    );
  }

  return (
    <main className="mq-main qh-main">
      <div className="mq-head">
        <h1>{course.name}</h1>
        <p>学习通题库 · {course.count} 题</p>
      </div>

      <div className="qh-layout">
        {/* 左：开始新的练习 */}
        <section className="qh-panel material qh-console">
          <header className="qh-console-head">
            <span className="qh-console-icon" aria-hidden="true">
              <IconQuiz size={20} />
            </span>
            <div>
              <h2>开始新的练习</h2>
              <p>自定义你的刷题计划</p>
            </div>
          </header>

          <div className="qh-form">
            <div className="qh-field qh-field-wide" ref={chapterRef}>
              <span className="qh-field-label">题库章节</span>
              <div className="qh-select">
                <button
                  type="button"
                  className="qh-select-btn"
                  aria-haspopup="listbox"
                  aria-expanded={openChapter}
                  onClick={() => setOpenChapter((v) => !v)}
                >
                  <IconBook size={16} />
                  <span className="qh-select-text">
                    {cfg.chapter === 'all' ? '综合练习（所有章节）' : cfg.chapter}
                  </span>
                  <IconChevronDown size={16} className="qh-select-caret" />
                </button>
                {openChapter && (
                  <ul className="qh-select-menu" role="listbox" aria-label="选择章节">
                    {[{ name: 'all', total: data.length }, ...chapters.map((name) => ({ name, total: data.filter((q) => q.chapter === name).length }))].map(
                      (row) => (
                        <li key={row.name}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={cfg.chapter === row.name}
                            className="qh-select-opt"
                            onClick={() => {
                              updateCfg({ chapter: row.name });
                              setOpenChapter(false);
                            }}
                          >
                            <span>{row.name === 'all' ? '综合练习（所有章节）' : row.name}</span>
                            <small>{row.total} 题</small>
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </div>

            <div className="qh-row2">
              <PillGroup
                label="题目数量"
                ariaLabel="题目数量"
                options={counts}
                value={cfg.count}
                onChange={(v) => updateCfg({ count: v as CountKind })}
              />
              <PillGroup
                label="题目类型"
                ariaLabel="题目类型"
                options={typeOptions}
                value={cfg.type}
                onChange={(v) => updateCfg({ type: v as PracticeConfig['type'] })}
              />
            </div>

            <div className="qh-row2">
              <PillGroup
                label="模式"
                ariaLabel="模式"
                options={FILTER_OPTIONS.map((f) => ({ value: f.value, label: filterLabel(f.value) }))}
                value={cfg.filter}
                onChange={(v) => updateCfg({ filter: v })}
              />
              <PillGroup
                label="出题顺序"
                ariaLabel="出题顺序"
                options={[
                  { value: 'order', label: '按题库顺序' },
                  { value: 'shuffle', label: '乱序' },
                ]}
                value={cfg.shuffle ? 'shuffle' : 'order'}
                onChange={(v) => updateCfg({ shuffle: v === 'shuffle' })}
              />
            </div>

            <ThresholdField />

            <div className="qh-modes">
              <button type="button" className="qh-mode qh-mode-quiz" disabled={quizPool === 0} onClick={() => begin('quiz')}>
                <IconQuiz size={20} />
                <b>开始刷题</b>
                <span>{countLabel('quiz')}</span>
              </button>
              <button type="button" className="qh-mode qh-mode-memo" onClick={() => begin('memorize')}>
                <IconBook size={20} />
                <b>背题模式</b>
                <span>{countLabel('memorize')}</span>
              </button>
            </div>

            <div className="qh-sub">
              <div className="qh-sub-head">
                <h3>背题排期</h3>
                <span>百词斩式 · 学过 → 复习 → 掌握</span>
              </div>
              <div className="qh-row2">
                <StudySettingField mode="learn" title="学习" />
                <StudySettingField mode="review" title="复习" />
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
              <div className="qh-sub-actions">
                <button
                  type="button"
                  className="qh-mini"
                  disabled={stats.fresh + stats.learning === 0}
                  onClick={() => navigate(`/quiz/${course.slug}/drill/learn`)}
                >
                  学新题 <span>{stats.fresh + stats.learning}</span>
                </button>
                <button
                  type="button"
                  className="qh-mini"
                  disabled={stats.due === 0}
                  onClick={() => navigate(`/quiz/${course.slug}/drill/review`)}
                >
                  复习到期 <span>{stats.due}</span>
                </button>
              </div>
            </div>

            <div className="qh-sub">
              <div className="qh-sub-head">
                <h3>显示</h3>
              </div>
              <div className="qh-row2">
                <PillGroup
                  label="选项"
                  ariaLabel="选项显示方式"
                  options={[
                    { value: 'full', label: '完整选项' },
                    { value: 'plain', label: '精简（仅字母）' },
                  ]}
                  value={cfg.plainOptions ? 'plain' : 'full'}
                  onChange={(v) => updateCfg({ plainOptions: v === 'plain' })}
                />
                <div className="qh-field">
                  <span className="qh-field-label">题库速览</span>
                  <button type="button" className="qh-mini qh-mini-wide" onClick={() => navigate(`/quiz/${course.slug}/browse`)}>
                    连续阅读全部题目
                    <IconArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 右：错题攻坚 / 收藏 / 数据报表 */}
        <aside className="qh-side">
          <div className="qh-cards">
            <button type="button" className="qh-bigcard qh-bigcard-wrong" onClick={() => begin('mistakes')} disabled={wrongCount === 0}>
              <span className="qh-bigcard-ic" aria-hidden="true">
                <IconX size={20} />
              </span>
              <b>{wrongCount}</b>
              <strong>错题攻坚</strong>
              <span>点击开始专项复习</span>
            </button>
            <button type="button" className="qh-bigcard qh-bigcard-fav" onClick={() => begin('favorites')} disabled={favCount === 0}>
              <span className="qh-bigcard-ic" aria-hidden="true">
                <IconStar size={20} />
              </span>
              <b>{favCount}</b>
              <strong>我的收藏</strong>
              <span>重点题目专项练习</span>
            </button>
          </div>

          <section className="qh-panel material qh-report">
            <header className="qh-report-head">
              <span className="qh-console-icon" aria-hidden="true">
                <IconCheck size={18} />
              </span>
              <div>
                <h2>数据报表</h2>
                <p>近 7 天学习趋势</p>
              </div>
            </header>
            <div className="qh-tiles">
              <div className="qh-tile">
                <span>累计已刷</span>
                <b>{report.attempted}</b>
              </div>
              <div className="qh-tile qh-tile-ok">
                <span>已掌握</span>
                <b>{masteredCount}</b>
              </div>
            </div>
            <div className="qh-trend">
              <MiniChart days={trend} label="近 7 天每天作答的题数" />
              <div className="qh-trend-x">
                {['六', '五', '四', '三', '二', '一', '今'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
              <p className="qh-trend-note">
                已刷 {attemptsMarks} 题 · 答对率 {report.attempted ? Math.round((report.correct / report.attempted) * 100) : 0}%
              </p>
            </div>
          </section>

          <section className="qh-panel material qh-book">
            <div className="qh-book-tabs" role="tablist" aria-label="题目账本">
              <button type="button" role="tab" aria-selected={book === 'wrong'} onClick={() => setBook('wrong')}>
                错题 {wrongCount}
              </button>
              <button type="button" role="tab" aria-selected={book === 'fav'} onClick={() => setBook('fav')}>
                收藏 {favCount}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="qh-book-more"
                onClick={() => navigate(`/quiz/${course.slug}/book/${book === 'wrong' ? 'wrong' : 'fav'}`)}
              >
                整本查看
                <IconArrowRight size={13} />
              </button>
            </div>
            <BookList course={course} bank={bank} book={book} />
          </section>

          <section className="qh-panel material qh-data">
            <h3>学习数据</h3>
            <div className="qh-data-rows">
              <div className="qh-data-row">
                <span>背题进度</span>
                <span className="qh-data-value">
                  {stats.learned} / {stats.total || course.count}
                </span>
              </div>
              <div className="pq-progress-bar" role="progressbar" aria-valuenow={stats.learned} aria-valuemax={stats.total || course.count}>
                <span style={{ width: `${(stats.learned / (stats.total || course.count)) * 100}%` }} />
              </div>
              <div className="qh-data-row">
                <span>已掌握（自动 / 手动）</span>
                <span className="qh-data-value">{masteredCount}</span>
              </div>
              <div className="qh-data-actions">
                <ClearProgress
                  done={stats.learned + Object.keys(attempts).length + masteredCount}
                  onClear={() => {
                    resetQuizState(course.slug);
                    clearAttempts(course.slug);
                    clearBook(course.slug, MASTERED_KIND);
                  }}
                  tip={`清空「${course.name}」的全部背题进度、作答统计与已掌握标记？`}
                />
                <button
                  type="button"
                  className="qh-mini"
                  onClick={() => navigate(`/quiz/${course.slug}/browse`)}
                >
                  <IconSearch size={14} />
                  题库速览
                </button>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div className="qh-stats">
        <div className="mq-stat">
          <b>{stats.total}</b>
          <span>总题量</span>
        </div>
        <div className="mq-stat">
          <b>{stats.learned}</b>
          <span>已学</span>
        </div>
        <div className="mq-stat">
          <b>{stats.due}</b>
          <span>待复习</span>
        </div>
        <div className="mq-stat">
          <b>{stats.graduated}</b>
          <span>已毕业</span>
        </div>
      </div>
      {/* 未来 14 天到期曲线保留在总览底部 */}
      <Forecast bank={data} state={qstate} now={now} />
    </main>
  );
}

/** 错题 / 收藏账本（右侧卡片内的题目列表） */
function BookList({ course, bank, book }: { course: QuizCourse; bank: QuizQuestion[] | null; book: 'wrong' | 'fav' }) {
  const marks = useCourseQMarks(course.slug);
  const entries = (bank ?? [])
    .filter((q) => marks[book][q.id]?.on)
    .sort((a, b) => (marks[book][b.id]?.t ?? 0) - (marks[book][a.id]?.t ?? 0))
    .slice(0, 5);
  if (bank !== null && entries.length === 0) {
    return (
      <p className="qh-book-empty">
        {book === 'wrong' ? '还没有错题——答错的题会自动进来。' : '还没有收藏——答题时点星标即可收藏。'}
      </p>
    );
  }
  return (
    <ul className="qh-book-list">
      {entries.map((q) => (
        <li key={q.id}>
          <span className="qh-book-kind" data-kind={q.kind}>
            {QUIZ_KINDS.find((k) => k.kind === q.kind)?.label ?? '题目'}
          </span>
          <span className="qh-book-text">{q.question}</span>
        </li>
      ))}
    </ul>
  );
}

/** 未来 14 天到期曲线（沿用旧版总览） */
function Forecast({ bank, state, now }: { bank: QuizQuestion[]; state: ReturnType<typeof useQuizState>; now: number }) {
  const days = useMemo(() => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const out = Array.from({ length: 14 }, (_, i) => ({ t: start.getTime() + i * DAY, n: 0 }));
    for (const q of bank) {
      const rec = state.cards[q.id];
      if (!rec || rec.st === 0 || rec.st === 3) continue;
      for (const d of out) {
        if (rec.due >= d.t && rec.due < d.t + DAY) {
          d.n += 1;
          break;
        }
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, state]);
  const peak = Math.max(1, ...days.map((d) => d.n));
  return (
    <section className="mq-card">
      <h2>背题排期 · 未来 14 天到期</h2>
      <div className="mq-chart" role="img" aria-label="未来十四天每天到期题数">
        {days.map((d, i) => (
          <div key={d.t} className="mq-col">
            <span className="mq-col-n">{d.n > 0 ? d.n : ''}</span>
            <div className="mq-bar-track">
              <div className="mq-bar" style={{ height: `${(d.n / peak) * 100}%` }} data-now={i === 0 || undefined} />
            </div>
            <span className="mq-col-x">
              {i === 0 ? '今天' : i === 1 ? '明天' : `${new Date(d.t).getMonth() + 1}/${new Date(d.t).getDate()}`}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------ 会话视图（转给 QuizSession） */

import SessionView from './QuizSession';
export type { PracticeStart };
