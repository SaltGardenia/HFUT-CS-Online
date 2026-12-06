import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QUIZ_KINDS } from '../../content/quizbank/consts';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import { resetQuizState, studyBank } from '../../lib/maoquiz';
import {
  COUNT_OPTIONS,
  FILTER_OPTIONS,
  MASTER_THRESHOLD_DEFAULT,
  MASTERED_KIND,
  attemptDaysOf,
  bookStatsOf,
  brushedIdsOf,
  chapterListOf,
  clearAttempts,
  readPracticeConfig,
  selectQuestions,
  shuffleItems,
  takeCount,
  useAttempts,
  useMasterThreshold,
  useQuizBooks,
  useQuizCardMap,
  clearBook,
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
  IconChevronDown,
  IconSearch,
  IconStar,
  IconX,
} from '../../components/icons';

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

/** 胶囊选项组（数量 / 题型 / 范围 / 顺序 / 选项 / 阈值共用） */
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

/** 自动掌握阈值：1 / 2 / 3 / 5 遍 + 自定义（与 Qbank 同款：连续答对 N 遍自动掌握，答错重置） */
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

/**
 * 学习通题库 · 课程总览（对齐 Qbank 的科目页）：
 *   1. 开始新的练习：章节 / 数量 / 题型 / 范围 / 顺序 / 掌握阈值，三个入口 刷题 · 背题 · 题库速览；
 *   2. 专项：错题攻坚、我的收藏、错题清单；
 *   3. 学习数据：总量、作答趋势、错题收藏账本、掌握进度。
 */
export default function QuizHome({ course }: { course: QuizCourse }) {
  const navigate = useNavigate();
  const books = useQuizBooks(course.slug);
  const cards = useQuizCardMap(course.slug);
  const attempts = useAttempts(course.slug);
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
  // 题型只在「题目类型」里选一次：题库始终是整本，不再按旧「跳过填空」偏好收窄
  const data = useMemo(() => studyBank(bank ?? [], false), [bank]);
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
  const attemptsCount = useMemo(() => Object.values(attempts).filter((s) => s.n > 0).length, [attempts]);
  const brushedCount = facts.brushed.size;

  // 当前配置能选出多少题（每个入口按钮显示数量）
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
  const typeOptions = [
    { value: 'all' as const, label: '全部' },
    ...QUIZ_KINDS.map((k) => ({ value: k.kind, label: k.label })),
  ];
  const filterLabel = (f: FilterKind) => FILTER_OPTIONS.find((x) => x.value === f)?.label ?? '全部';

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
      <h1>{course.name}</h1>
      <p className="qh-lede">
        学习通题库共 {course.count} 题，按章节、题型与学习状态组一套练习：刷题独立作答、背题逐题对照答案；
        错题与收藏自动归档，连续答对到阈值自动记为已掌握，也可在题卡上手动标记。
      </p>

      {/* 1. 开始新的练习 */}
      <section className="qh-sec">
        <h2>
          <span className="h2-no" aria-hidden="true">1</span>
          <span className="h2-title">开始新的练习</span>
        </h2>
        <div className="qh-console-card">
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
                  <IconBook size={15} />
                  <span className="qh-select-text">
                    {cfg.chapter === 'all' ? '综合练习（所有章节）' : cfg.chapter}
                  </span>
                  <IconChevronDown size={15} className="qh-select-caret" />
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
                label="出题范围"
                ariaLabel="出题范围"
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

            <div className="qh-row2">
              <ThresholdField />
              <PillGroup
                label="选项显示"
                ariaLabel="选项显示方式"
                options={[
                  { value: 'full', label: '完整选项' },
                  { value: 'plain', label: '精简（仅字母）' },
                ]}
                value={cfg.plainOptions ? 'plain' : 'full'}
                onChange={(v) => updateCfg({ plainOptions: v === 'plain' })}
              />
            </div>
          </div>

          <div className="qh-launch">
            <button type="button" className="qh-launch-btn" disabled={quizPool === 0} onClick={() => begin('quiz')}>
              <span className="qh-launch-main">
                开始刷题
                <IconArrowRight size={16} />
              </span>
              <span className="qh-launch-sub">{countLabel('quiz')}</span>
            </button>
            <button type="button" className="qh-launch-btn" onClick={() => begin('memorize')}>
              <span className="qh-launch-main">
                背题模式
                <IconArrowRight size={16} />
              </span>
              <span className="qh-launch-sub">{countLabel('memorize')}</span>
            </button>
            <button type="button" className="qh-launch-btn" onClick={() => navigate(`/quiz/${course.slug}/browse`)}>
              <span className="qh-launch-main">
                题库速览
                <IconArrowRight size={16} />
              </span>
              <span className="qh-launch-sub">连续阅读全部题目，不计作答</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. 专项 */}
      <section className="qh-sec">
        <h2>
          <span className="h2-no" aria-hidden="true">2</span>
          <span className="h2-title">专项</span>
        </h2>
        <div className="qh-special">
          <button type="button" className="card qh-special-card" onClick={() => begin('mistakes')} disabled={wrongCount === 0}>
            <h3>
              <IconX size={14} />
              错题攻坚
            </h3>
            <p>{wrongCount > 0 ? `${wrongCount} 道错题待重做 · 答对的题会自动移出` : '还没有错题——答错的题会自动进来'}</p>
          </button>
          <button type="button" className="card qh-special-card" onClick={() => begin('favorites')} disabled={favCount === 0}>
            <h3>
              <IconStar size={14} />
              我的收藏
            </h3>
            <p>{favCount > 0 ? `${favCount} 道收藏 · 重点题目单独练一遍` : '答题时点题卡右上角星标即可收藏'}</p>
          </button>
          <Link className="card qh-special-card" to={`/quiz/${course.slug}/browse?filter=wrong`}>
            <h3>
              <IconSearch size={14} />
              错题清单
            </h3>
            <p>按顺序阅读错题与答案，不重新作答</p>
          </Link>
        </div>
      </section>

      {/* 3. 学习数据 */}
      <section className="qh-sec">
        <h2>
          <span className="h2-no" aria-hidden="true">3</span>
          <span className="h2-title">学习数据</span>
        </h2>
        <div className="qh-stats">
          <div className="mq-stat">
            <b>{data.length || course.count}</b>
            <span>总题量</span>
          </div>
          <div className="mq-stat">
            <b>{report.attempted}</b>
            <span>累计已刷</span>
          </div>
          <div className="mq-stat">
            <b>{masteredCount}</b>
            <span>已掌握</span>
          </div>
          <div className="mq-stat">
            <b>{wrongCount}</b>
            <span>错题本</span>
          </div>
        </div>
        <div className="card-grid qh-data-cards">
          <div className="card">
            <h3>近 7 天作答</h3>
            <p>
              已刷 {attemptsCount} 题 · 答对率 {report.attempted ? Math.round((report.correct / report.attempted) * 100) : 0}%
            </p>
            <div className="qh-trend">
              <div className="qh-chart" role="img" aria-label="近 7 天每天作答的题数">
                {trend.map((n, i) => (
                  <div key={i} className="qh-chart-col" title={`${n} 题`}>
                    <i style={{ height: `${(n / Math.max(1, ...trend)) * 100}%` }} data-empty={n === 0 ? true : undefined} />
                  </div>
                ))}
              </div>
              <div className="qh-trend-x">
                {['六', '五', '四', '三', '二', '一', '今'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="card qh-book">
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
                onClick={() => navigate(`/quiz/${course.slug}/book/${book}`)}
              >
                整本查看
                <IconArrowRight size={13} />
              </button>
            </div>
            <BookList course={course} bank={bank} book={book} />
          </div>
          <div className="card">
            <h3>学习进度</h3>
            <p>
              已做过 {brushedCount} / {data.length || course.count} 题 · 已掌握 {masteredCount} 题
            </p>
            <div className="pq-progress-bar" role="progressbar" aria-valuenow={brushedCount} aria-valuemax={data.length || course.count}>
              <span style={{ width: `${(brushedCount / (data.length || course.count)) * 100}%` }} />
            </div>
            <div className="qh-plan-foot">
              <ClearProgress
                done={brushedCount + masteredCount}
                onClear={() => {
                  clearAttempts(course.slug);
                  // 背题账与已掌握标记一并清空（两本旧账：旧版本的排期与掌握）
                  clearLegacy(course.slug);
                }}
                tip={`清空「${course.name}」的作答统计与已掌握标记？`}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * 清空本课的作答统计、背题账（旧版本遗留的排期账，本页已不再写入）与已掌握标记；
 * 错题本与收藏本保留，由各自的「整本查看」页单独清理。
 */
function clearLegacy(slug: string) {
  resetQuizState(slug);
  clearBook(slug, MASTERED_KIND);
}

/** 错题 / 收藏账本（数据卡内的题目列表） */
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

/* ------------------------------------------------ 会话视图（转给 QuizSession） */

import SessionView from './QuizSession';
export type { PracticeStart };
