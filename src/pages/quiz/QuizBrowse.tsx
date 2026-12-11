import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { QUIZ_KINDS, quizKindLabel, optionsOf } from '../../content/quizbank/consts';
import { loadQuizBank, type QuizCourse } from '../../content/quizbank';
import type { QuizQuestion } from '../../content/quizbank/types';
import { decodeEntities } from '../../lib/text';
import { setQMark } from '../../lib/sync/local';
import { useCourseQMarks } from '../../lib/sync';
import { answerFullTextOf, blankMarkOf } from './QuestionCard';
import {
  arrangeSimilar,
  chapterListOf,
  groupSimilar,
  matchKeyword,
  numberById,
  readBrowsePosition,
  readBrowseSetting,
  shuffleItems,
  useQuizBooks,
  writeBrowsePosition,
  writeBrowseSetting,
  writeQMark,
  MASTERED_KIND,
  type BrowseSetting,
} from '../../lib/quizPractice';
import { IconCheck, IconChevronUp, IconSearch, IconStar, IconX } from '../../components/icons';
import { MotionTopButton, TopButton } from '../../components/TopButton';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];


interface Props {
  course: QuizCourse;
}

/**
 * 题库速览（对齐 Qbank）：默认按题库顺序连续展示全部题目与答案；
 * 支持筛选（题型 / 章节 / 学习状态）、搜索（题干 / 选项 / 答案 / 题号）、乱序、
 * 相似题聚合、显示选项 / 显示解析开关、题号跳转与阅读位置恢复。
 * 浏览与揭晓不计作答、不计掌握，不改任何学习记录。
 */
export default function QuizBrowse({ course }: Props) {
  const [search] = useSearchParams();
  const filterParam = search.get('filter');
  const [bank, setBank] = useState<QuizQuestion[] | null>(null);
  const [setting, setSetting] = useState<BrowseSetting>(() => ({
    ...readBrowseSetting(course.slug),
    // 深链 ?filter=wrong|fav from 错题/收藏卡：只看那一类
    status:
      filterParam === 'wrong' ? 'wrong' : filterParam === 'fav' ? 'favorite' : readBrowseSetting(course.slug).status,
  }));
  const [jump, setJump] = useState('');
  /** 手机端目录默认收起，只露前几行，点「展开目录」再看全部题号 */
  const [dirOpen, setDirOpen] = useState(false);
  const dirRef = useRef<HTMLElement>(null);
  const [jumpError, setJumpError] = useState(false);
  const [savedPos] = useState(() => readBrowsePosition(course.slug));
  /** 首屏按上次读到的题号落位：等题库渲染完再滚一次，之后用户一动就交给滚动监听 */
  const restorePending = useRef(savedPos !== null);
  const st = useRef({ pos: savedPos ?? 0, t0: 0, beat: 0, done: savedPos === null });
  const stv = st.current;
  const marks = useCourseQMarks(course.slug);
  const books = useQuizBooks(course.slug);
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const posRef = useRef(1);
  const rafRef = useRef(0);
  const reduced = useReducedMotion();
  /** 置顶按钮：越过首屏卡片后浮出（滚动容器不是 window，按容器 scrollTop 判断） */
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let alive = true;
    loadQuizBank(course).then((b) => {
      if (alive) setBank(b);
    });
    return () => {
      alive = false;
    };
  }, [course]);

  const update = (patch: Partial<BrowseSetting>) => {
    setSetting((prev) => {
      const next = { ...prev, ...patch };
      writeBrowseSetting(course.slug, next);
      return next;
    });
  };

  const rows = useMemo(() => {
    const num = numberById(bank ?? []);
    return (bank ?? []).map((q) => ({ q, number: num.get(q.id) ?? 0 }));
  }, [bank]);
  const chapters = useMemo(() => chapterListOf(bank ?? []), [bank]);

  const unbrowsed = setting.order === 'original' && !setting.keyword.trim() && setting.type === 'all' && setting.chapter === 'all' && setting.status === 'all';
  const filtered = useMemo(
    () =>
      rows.filter(
        ({ q, number }) =>
          (setting.type === 'all' || q.kind === setting.type) &&
          (setting.chapter === 'all' || q.chapter === setting.chapter) &&
          (setting.status === 'all' ||
            (setting.status === 'favorite' && books.fav.has(q.id)) ||
            (setting.status === 'wrong' && books.wrong.has(q.id)) ||
            (setting.status === 'unmastered' && !books.mastered.has(q.id)) ||
            (setting.status === 'mastered' && books.mastered.has(q.id))) &&
          matchKeyword(q, number, setting.keyword),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, setting.type, setting.chapter, setting.status, setting.keyword, books],
  );

  /** 展示顺序：原始 / 落库乱序（按课程保存，刷新不跳）/ 相似题聚合 */
  const display = useMemo(() => {
    if (setting.order === 'similar') {
      const grouped = arrangeSimilar(groupSimilar(filtered.map((r) => r.q)));
      const byQid = new Map(filtered.map((r) => [r.q.id, r]));
      return grouped.map((g) => ({ ...byQid.get(g.item.id)!, group: g.group }));
    }
    if (setting.shuffle) {
      // 固定种子的伪随机：同一课程每次进入顺序一致，不会刷新就跳位置
      let x = 0x2f6b1d3;
      const rand = () => {
        x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
        return x / 4294967296;
      };
      return shuffleItems(filtered, rand).map((r) => ({ ...r, group: 0 }));
    }
    return filtered.map((r) => ({ ...r, group: 0 }));
  }, [filtered, setting.order, setting.shuffle]);

  const displayNumbers = useMemo(() => new Set(display.map((r) => r.number)), [display]);
  /**
   * 目录格子：收起时只给前 20 个题号，但当前题读到后面时要把那一格也放进来
   * （否则 100 之后的题号没有 DOM，跳转与高亮都找不到它），按位置插在末尾一段。
   */
  const dirRows = useMemo(() => {
    if (dirOpen) return display;
    if (display.length <= 20) return display;
    const head = display.slice(0, 20);
    const idx = display.findIndex((r) => r.number === current);
    if (idx < 20) return head;
    const around = display.slice(Math.max(20, idx - 2), idx + 3);
    return [...head, ...around];
  }, [display, dirOpen, current]);
  const activeIndex = display.findIndex((r) => r.number === current);
  const progress = display.length ? Math.round(((activeIndex >= 0 ? activeIndex : 0) + 1) * 100 / display.length) : 0;

  /** 跳到某原题号（筛选后仍可通过题号定位，只看当前展示里的题） */
  const goTo = (number: number) => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-browse-number="${number}"]`);
    if (el) {
      el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
      // 外壳的整页滚动记忆会在别处回写 window.scrollY，这里清掉本次跳转带来的整页偏移
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      posRef.current = number;
      setCurrent(number);
      if (unbrowsed) writeBrowsePosition(course.slug, number);
    }
  };

  /**
   * 滚动时记录当前位置（命中当前视口的第一张卡）；只有原始顺序且无筛选才落盘阅读位置。
   * 首屏恢复期间不记录：列表刚铺开时的中间态会落到第 1 题，把上次位置覆盖掉。
   */
  /** 恢复期里是否收到过「用户自己的」滚动：程序触发的 scroll（scrollIntoView / 布局变化）不算 */
  const userScrolled = useRef(false);
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const mark = (e: Event) => {
      if (e.isTrusted) userScrolled.current = true;
    };
    const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
    const onKey = (e: KeyboardEvent) => {
      if (keys.includes(e.key)) userScrolled.current = true;
    };
    scroller.addEventListener('wheel', mark, { passive: true });
    scroller.addEventListener('touchmove', mark, { passive: true });
    scroller.addEventListener('pointerdown', mark, { passive: true });
    scroller.addEventListener('mousedown', mark, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      scroller.removeEventListener('wheel', mark);
      scroller.removeEventListener('touchmove', mark);
      scroller.removeEventListener('pointerdown', mark);
      scroller.removeEventListener('mousedown', mark);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const onScroll = () => {
    setShowTop((scrollRef.current?.scrollTop ?? 0) > 120);
    if (restorePending.current) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const list = listRef.current;
      const scroller = scrollRef.current;
      if (!list || !scroller || !list.children.length) return;
      const top = scroller.getBoundingClientRect().top + 120;
      // 用阅读线（不是视口顶边）判断「当前读到哪一题」：取第一张越过阅读线的卡
      let pick: HTMLElement | null = null;
      for (const card of Array.from(list.querySelectorAll<HTMLElement>('[data-browse-number]'))) {
        if (card.getBoundingClientRect().bottom > top) {
          pick = card;
          break;
        }
      }
      const n = Number(pick?.dataset.browseNumber);
      if (Number.isFinite(n) && n > 0) {
        setCurrent(n);
        // 同步把目录滚到当前题，否则「当前」那一格可能在目录的可视区外
        {
          const nav = document.querySelector<HTMLElement>('.mb-dir-grid');
          const btn = nav?.querySelector<HTMLElement>(`[data-dir-n="${n}"]`);
          if (nav && btn) {
            const nr = nav.getBoundingClientRect();
            const br = btn.getBoundingClientRect();
            if (br.top < nr.top || br.bottom > nr.bottom) {
              nav.scrollTop += br.top - nr.top - (nr.height - br.height) / 2;
            }
          }
        }
        if (unbrowsed && posRef.current !== n) {
          posRef.current = n;
          writeBrowsePosition(course.slug, n);
        }
      }
    });
  };
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  /** 筛选条件变化：回到顶部，并把当前题号归到第一张展示的卡 */
  const filterKey = `${setting.keyword}|${setting.type}|${setting.chapter}|${setting.status}|${setting.order}|${setting.shuffle}`;
  const firstFilterRun = useRef(true);
  useEffect(() => {
    if (firstFilterRun.current) {
      firstFilterRun.current = false;
      return;
    }
    restorePending.current = false;
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const first = display[0]?.number;
    if (first) setCurrent(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  /**
   * 首屏恢复阅读位置：题卡是虚拟渲染的（content-visibility），首批卡出现后高度还会继续变大，
   * 单次 scrollIntoView 会被后续布局夹回去。这里按时间表连续校正几次（不随重挂载重置），
   * 校正期间不记录位置；用户一旦自己滚动（wheel/touch）就停下，不把人拽走。
   */
  useEffect(() => {
    // 题卡渲染出来时才有高度可滚。StrictMode 会「挂载→卸载→再挂载」，卸载时定时器会被清掉，
    // 所以这里用一个「每帧检查」的循环来推进，completion 是最后一个待执行的节拍，
    // 重挂载后按已过时间继续走，不会从头再来（st && stv.t0 记录开始时间）。
    if (stv.t0 === 0) {
      const el = listRef.current;
      if (!el || !el.children.length) return;
      stv.t0 = performance.now();
    }
    let cancelled = false;
    const beats = [0, 160, 480, 1000, 1700];
    const apply = () => {
      if (cancelled || stv.done) return;
      const list = listRef.current;
      const el = list?.querySelector<HTMLElement>(`[data-browse-number="${stv.pos}"]`);
      if (!list || !el) return;
      el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
      // 保持整页停在顶栏下方，位置只由内层滚动容器承担（外壳的整页记忆会回写 window.scrollY）
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      posRef.current = stv.pos;
      setCurrent(stv.pos);
    };
    const stop = () => {
      stv.done = true;
      restorePending.current = false;
    };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchmove', stop, { passive: true, once: true });
    const tick = () => {
      if (cancelled || stv.done) return;
      if (userScrolled.current) {
        // 用户自己滚动：立刻把阅读位置交给滚动监听，并沿用他滚到的位置
        stv.done = true;
        restorePending.current = false;
        return;
      }
      const elapsed = performance.now() - stv.t0;
      for (; stv.beat < beats.length && beats[stv.beat] <= elapsed; stv.beat += 1) apply();
      if (stv.beat >= beats.length) {
        stv.done = true;
        restorePending.current = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitJump = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(jump);
    if (displayNumbers.has(n)) {
      setJumpError(false);
      goTo(n);
      setJump('');
    } else {
      setJumpError(true);
    }
  };

  const toggleFav = (id: string) => setQMark(course.slug, 'fav', id, !marks.fav[id]?.on);
  const toggleMastered = (id: string) => writeQMark(course.slug, MASTERED_KIND, id, !books.mastered.has(id));

  const filterCount =
    (setting.keyword.trim() ? 1 : 0) + (setting.type !== 'all' ? 1 : 0) + (setting.chapter !== 'all' ? 1 : 0) + (setting.status !== 'all' ? 1 : 0);

  return (
    <main className="mq-main mb-main">
      <div className="mb-head">
        <div className="mb-head-text">
          <h1>题库速览</h1>
          <p>
            {course.name} · 共 {bank?.length ?? course.count} 题 · 浏览不计作答、不计掌握
          </p>
        </div>
        <div className="mb-order" role="group" aria-label="排列方式">
          <button type="button" aria-pressed={setting.order === 'original' && !setting.shuffle} onClick={() => update({ order: 'original', shuffle: false })}>
            逐题浏览
          </button>
          <button type="button" aria-pressed={setting.shuffle} onClick={() => update({ order: 'original', shuffle: true })}>
            乱序
          </button>
          <button type="button" aria-pressed={setting.order === 'similar'} onClick={() => update({ order: 'similar' })}>
            相似题聚合
          </button>
        </div>
      </div>
      <div className="mb-head-bar">
        <i style={{ width: `${progress}%` }} />
      </div>

      <div className="mb-layout">
        {/* 左：目录 + 跳转 */}
        <aside className="mb-dir" aria-label="题目目录">
          <form className="mb-jump" onSubmit={submitJump}>
            <input
              type="number"
              min={1}
              max={rows.length || 1}
              value={jump}
              placeholder="题号"
              aria-label="跳转题号"
              onChange={(e) => {
                setJump(e.target.value);
                setJumpError(false);
              }}
            />
            <button type="submit" disabled={!jump}>跳转</button>
          </form>
          {jumpError && <p className="mb-jump-err">当前筛选下没有第 {jump} 题</p>}

          <div className="mb-dir-count">
            <b>{activeIndex >= 0 ? activeIndex + 1 : 0}</b> / {display.length}
          </div>
          <nav ref={dirRef} className={`mb-dir-grid${dirOpen ? ' is-open' : ''}`} aria-label="题号导航">
            {dirRows.map((row) => (
              <button
                key={row.q.id}
                type="button"
                data-dir-n={row.number}
                className="mb-dir-n"
                data-status={
                  books.mastered.has(row.q.id)
                    ? 'mastered'
                    : books.wrong.has(row.q.id)
                      ? 'wrong'
                      : books.fav.has(row.q.id)
                        ? 'fav'
                        : undefined
                }
                aria-current={row.number === current ? 'true' : undefined}
                onClick={() => goTo(row.number)}
              >
                {row.number}
              </button>
            ))}
            {display.length === 0 && <p className="mq-empty">暂无匹配题目</p>}
            {dirOpen && display.length > 0 && (
              <button type="button" className="mb-dir-more" onClick={() => setDirOpen(false)}>
                收起目录
              </button>
            )}
          </nav>
          {!dirOpen && display.length > 20 && (
            <button type="button" className="mb-dir-more" onClick={() => setDirOpen(true)}>
              展开全部 {display.length} 个题号
            </button>
          )}
        </aside>

        {/* 中：连续阅读 */}
        <div className="mb-scroll" ref={scrollRef} onScroll={onScroll}>
          <div className="mb-list" ref={listRef}>
            {display.map((row, i) => {
              const q = row.q;
              const prevGroup = i > 0 ? display[i - 1].group : 0;
              return (
                <div key={q.id} className="mb-item">
                  {row.group > 0 && row.group !== prevGroup && <div className="mb-group">相似题 · 第 {row.group} 组</div>}
                  <BrowseCard
                    q={q}
                    number={row.number}
                    showAnswers={setting.showAnswers}
                    showOptions={setting.showOptions}
                    showAnalysis={setting.showAnalysis}
                    fav={!!marks.fav[q.id]?.on}
                    mastered={books.mastered.has(q.id)}
                    wrong={books.wrong.has(q.id)}
                    onToggleFav={() => toggleFav(q.id)}
                    onToggleMastered={() => toggleMastered(q.id)}
                  />
                </div>
              );
            })}
            <p className="mb-end">{display.length ? '已到达末尾' : '暂无符合条件的题目'}</p>
          </div>
        </div>

        {/* 右：筛选与显示 */}
        <aside className="mb-side" aria-label="阅读设置">
          <div className="mb-side-sec">
            <div className="mb-side-head">
              <h2>筛选</h2>
              {filterCount > 0 && (
                <button type="button" className="mb-reset" onClick={() => update({ keyword: '', type: 'all', chapter: 'all', status: 'all' })}>
                  重置
                </button>
              )}
            </div>
            <label className="mb-search">
              <IconSearch size={15} />
              <input
                value={setting.keyword}
                placeholder="搜索题干、选项、答案或题号"
                aria-label="搜索题目"
                onChange={(e) => update({ keyword: e.target.value })}
              />
              {setting.keyword && (
                <button type="button" aria-label="清空搜索" onClick={() => update({ keyword: '' })}>
                  <IconX size={14} />
                </button>
              )}
            </label>
            <label className="mb-field">
              题型
              <select value={setting.type} aria-label="筛选题型" onChange={(e) => update({ type: e.target.value as BrowseSetting['type'] })}>
                <option value="all">全部题型</option>
                {QUIZ_KINDS.map((k) => (
                  <option key={k.kind} value={k.kind}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mb-field">
              章节
              <select value={setting.chapter} aria-label="筛选章节" onChange={(e) => update({ chapter: e.target.value })}>
                <option value="all">全部章节</option>
                {chapters.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="mb-field">
              学习状态
              <select value={setting.status} aria-label="筛选学习状态" onChange={(e) => update({ status: e.target.value as BrowseSetting['status'] })}>
                <option value="all">全部状态</option>
                <option value="favorite">收藏</option>
                <option value="wrong">错题</option>
                <option value="unmastered">未掌握</option>
                <option value="mastered">已掌握</option>
              </select>
            </label>
          </div>
          <div className="mb-side-sec">
            <h2>显示内容</h2>
            {(
              [
                ['showAnswers', '显示答案'],
                ['showOptions', '显示选项'],
                ['showAnalysis', '显示解析'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={setting[key]}
                className="mq-setting-row mb-switch"
                onClick={() => update({ [key]: !setting[key] })}
              >
                {label}
                <span className="mq-switch" aria-hidden="true">
                  <i />
                </span>
              </button>
            ))}
          </div>
          <div className="mb-side-sec mb-legend">
            <h2>图例</h2>
            <p>
              <i className="mb-dot" data-status="mastered" />
              已掌握
            </p>
            <p>
              <i className="mb-dot" data-status="wrong" />
              错题
            </p>
            <p>
              <i className="mb-dot" data-status="fav" />
              收藏
            </p>
          </div>
        </aside>
      </div>
      {/* 置顶按钮：滚动容器不是 window，所以交给共用组件的自定义按钮 slot */}
      <MotionTopButton show={showTop} reduced={reduced}>
        <TopButton
          className="mb-top"
          icon={<IconChevronUp size={16} />}
          onClick={() =>
            scrollRef.current?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
          }
        />
      </MotionTopButton>
    </main>
  );
}

/** 速览中的一张题卡：答案默认展示（可在右侧关闭），每题可单独揭晓 */
function BrowseCard({
  q,
  number,
  showAnswers,
  showOptions,
  showAnalysis,
  fav,
  mastered,
  wrong,
  onToggleFav,
  onToggleMastered,
}: {
  q: QuizQuestion;
  number: number;
  showAnswers: boolean;
  showOptions: boolean;
  showAnalysis: boolean;
  fav: boolean;
  mastered: boolean;
  wrong: boolean;
  onToggleFav: () => void;
  onToggleMastered: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const visible = showAnswers || revealed;
  const objective = q.kind === 'single' || q.kind === 'multiple' || q.kind === 'judge';
  const options = optionsOf(q);
  const answerIdx = objective ? (q.answer as number[]) : [];

  return (
    <article id={`browse-q-${number}`} data-browse-number={number} data-browse-id={q.id} className="mb-card">
      <div className="mb-card-head">
        <b className="mb-num">第 {number} 题</b>
        <span className="mb-kind" data-kind={q.kind}>
          {quizKindLabel(q.kind)}
        </span>
        <span className="mb-chapter">{q.chapter}</span>
        {mastered && <span className="mb-flag">已掌握</span>}
        {wrong && <span className="mb-flag mb-flag-wrong">错题</span>}
        <button
          type="button"
          className={`pq-fav mb-fav${fav ? ' on' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? '取消收藏' : '收藏此题'}
          onClick={onToggleFav}
        >
          <IconStar size={15} />
        </button>
        <button
          type="button"
          className={`qc-master${mastered ? ' on' : ''}`}
          aria-pressed={mastered}
          onClick={onToggleMastered}
        >
          <IconCheck size={12} />
          {mastered ? '已掌握' : '掌握'}
        </button>
      </div>
      <p className="mb-q">{blankMarkOf(decodeEntities(q.question))}</p>
      {objective && showOptions && (
        <ul className="mb-opts">
          {options.map((o, i) => {
            const correct = visible && answerIdx.includes(i);
            return (
              <li key={i} className={correct ? 'ok' : undefined}>
                <span className="mb-opt-key">{LETTERS[i]}</span>
                <span>{decodeEntities(o)}</span>
                {correct && <IconCheck size={14} />}
              </li>
            );
          })}
        </ul>
      )}
      {visible ? (
        <div className="mb-ans">
          <b>答案：</b>
          <span className="mb-ans-text">{answerFullTextOf(q)}</span>
          {!showAnswers && (
            <button type="button" className="mb-hide" onClick={() => setRevealed(false)}>
              隐藏
            </button>
          )}
        </div>
      ) : (
        <button type="button" className="btn mb-reveal" onClick={() => setRevealed(true)}>
          揭晓答案
        </button>
      )}
      {visible && showAnalysis && (
        <div className="mb-analysis">
          <b>解析</b>
          <span>{q.explanation ? decodeEntities(q.explanation) : '暂无解析'}</span>
        </div>
      )}
    </article>
  );
}
