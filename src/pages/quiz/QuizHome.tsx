import { useEffect, useMemo, useState } from 'react';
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
import { GlassSelect, GlassTabs, GlassCard, GlassActionButton } from '../../components/liquid-glass';
import ClearProgress from '../../components/practice/ClearProgress';
import {
  IconArrowRight,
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

/** 胶囊选项组（数量 / 题型 / 范围 / 顺序 / 选项 / 阈值共用）
 *  改用液态玻璃的 GlassTabs：选中态是一枚随选择滑动、带折射的透镜，
 *  并自带 radiogroup 的键盘语义（单一 tab 停靠点 + 方向键切换）。 */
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
      <GlassTabs
        aria-label={ariaLabel}
        size="sm"
        options={options.map((o) => ({ value: String(o.value), label: o.label }))}
        value={String(value)}
        onValueChange={(v) => {
          const hit = options.find((o) => String(o.value) === v);
          if (hit) onChange(hit.value);
        }}
        highlightClassName="bg-[var(--glass-strong)] dark:bg-[var(--glass-strong)]"
        className="qh-glass-tabs"
      />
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
      <div className="qh-threshold-row">
        {/* 预设值与页面其余选项组同款：库的 GlassTabs（分段控件 + 滑动透镜）。
            阈值可能被写成预设以外的数值，此时不选中任何一项 */}
        <GlassTabs
          aria-label="自动掌握阈值"
          size="sm"
          options={presets.map((n) => ({
            value: String(n),
            label: n === MASTER_THRESHOLD_DEFAULT ? `${n}遍（默认）` : `${n}遍`,
          }))}
          value={presets.includes(threshold) ? String(threshold) : ''}
          onValueChange={(v) => writeMasterThreshold(Number(v))}
          highlightClassName="bg-[var(--glass-strong)] dark:bg-[var(--glass-strong)]"
          className="qh-glass-tabs qh-threshold-tabs"
        />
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
  const [book, setBook] = useState<'wrong' | 'fav'>('wrong');
  const [cfg, updateCfg] = usePracticeConfig(course);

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

  /**
   * 按当前配置选题并进入会话：跳独立路由 /session/:mode（顶栏返回、后退都能用），
   * 本组题目 id 放在 history state 里，刷新这一页时（没有 state）退回总览。
   */
  const begin = (mode: PracticeMode) => {
    const list = selectQuestions(data, cfg, facts, { mode });
    const picked = takeCount(cfg.shuffle ? shuffleItems(list) : list, cfg.count);
    if (!picked.length) return;
    navigate(`/quiz/${course.slug}/session/${mode}`, { state: { ids: picked.map((q) => q.id) } });
  };

  const counts = COUNT_OPTIONS.map((c) => ({ value: c, label: c === 'all' ? '全部' : String(c) }));
  const typeOptions = [
    { value: 'all' as const, label: '全部' },
    ...QUIZ_KINDS.map((k) => ({ value: k.kind, label: k.label })),
  ];
  const filterLabel = (f: FilterKind) => FILTER_OPTIONS.find((x) => x.value === f)?.label ?? '全部';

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
        {/* 设置面板 = 库的 GlassCard（tinted：表面用站点面板色，长文可读） */}
        <GlassCard material="tinted" className="card qh-console-card">
          <div className="qh-form">
            <div className="qh-field qh-field-wide">
              <GlassSelect
                label="题库章节"
                className="qh-glass-select"
                value={cfg.chapter}
                onValueChange={(v) => updateCfg({ chapter: v ?? 'all' })}
                options={[
                  { value: 'all', label: `综合练习（所有章节）· ${data.length} 题` },
                  ...chapters.map((name) => ({
                    value: name,
                    label: `${name} · ${data.filter((q) => q.chapter === name).length} 题`,
                  })),
                ]}
              />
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
            {/* 三个入口用库的 ActionButton：文字 + 右侧箭头水滴。
                onAction 返回的 Promise 在路由跳转后自然结束，按钮只在这一瞬处于 pending。
                主操作（开始刷题）用主题色实底，另两个走 clear 玻璃 */}
            <GlassActionButton
              material="tinted"
              className="qh-launch-btn qh-launch-primary"
              icon={<IconArrowRight size={16} />}
              disabled={quizPool === 0}
              onAction={() => begin('quiz')}
            >
              开始刷题
            </GlassActionButton>
            <GlassActionButton
              className="qh-launch-btn"
              icon={<IconArrowRight size={16} />}
              onAction={() => begin('memorize')}
            >
              背题模式
            </GlassActionButton>
            <GlassActionButton
              className="qh-launch-btn"
              icon={<IconArrowRight size={16} />}
              onAction={() => navigate(`/quiz/${course.slug}/browse`)}
            >
              题库速览
            </GlassActionButton>
          </div>
        </GlassCard>
      </section>

      {/* 2. 专项 */}
      <section className="qh-sec">
        <h2>
          <span className="h2-no" aria-hidden="true">2</span>
          <span className="h2-title">专项</span>
        </h2>
        <div className="qh-special">
          <GlassCard material="tinted" className="card qh-special-card p-5">
            <button type="button" className="card-link" onClick={() => begin('mistakes')} disabled={wrongCount === 0}>
              <h3>
                <IconX size={14} />
                错题攻坚
              </h3>
              <p>{wrongCount > 0 ? `${wrongCount} 道错题待重做 · 答对的题会自动移出` : '还没有错题——答错的题会自动进来'}</p>
            </button>
          </GlassCard>
          <GlassCard material="tinted" className="card qh-special-card p-5">
            <button type="button" className="card-link" onClick={() => begin('favorites')} disabled={favCount === 0}>
              <h3>
                <IconStar size={14} />
                我的收藏
              </h3>
              <p>{favCount > 0 ? `${favCount} 道收藏 · 重点题目单独练一遍` : '答题时点题卡右上角星标即可收藏'}</p>
            </button>
          </GlassCard>
          <GlassCard material="tinted" className="card qh-special-card p-5">
            <Link className="card-link" to={`/quiz/${course.slug}/browse?filter=wrong`}>
              <h3>
                <IconSearch size={14} />
                错题清单
              </h3>
              <p>按顺序阅读错题与答案，不重新作答</p>
            </Link>
          </GlassCard>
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
          <GlassCard material="tinted" className="card p-5">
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
          </GlassCard>
          <GlassCard material="tinted" className="card qh-book p-5">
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
          </GlassCard>
          <GlassCard material="tinted" className="card p-5">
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
          </GlassCard>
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
