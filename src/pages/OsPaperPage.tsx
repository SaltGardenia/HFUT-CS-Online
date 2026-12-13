import { Fragment, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { OS_BASE } from '../courses/registry';
import { osChapters, osPapers, OS_KIND_LABEL } from '../content/os';
import type { OsPaper, OsQuizKind, OsTag } from '../content/os';
import PracticeCard from '../components/practice/PracticeCard';
import PracticeReport from '../components/practice/report/PracticeReport';
import { shellDeckMeta } from '../components/practice/report/aggregates';
import ClearProgress from '../components/practice/ClearProgress';
import { clearProgress, useProgressStore } from '../lib/sync';
import { setQMark } from '../lib/sync/local';
import { useQuestionBooks } from '../lib/questionBooks';
import { MotionTopButton, scrollToTop, TOP_BUTTON_SHOW_AT } from '../components/TopButton';

/** 作答结果的持久化 key（OS 课程独立于算法课的进度存储） */
const STORE_KEY = 'os-practice-progress-v1';
type Result = 'right' | 'wrong' | 'revealed';

/** 多空填空由子题卡合并为原卷题号后，迁移旧进度与收藏/错题标记。 */
const LEGACY_FILL_MERGES = [
  { id: 'p2-f14', oldIds: ['p2-f14-1', 'p2-f14-2'] },
  { id: 'p2-f16', oldIds: ['p2-f16-1', 'p2-f16-2'] },
  { id: 'p2-f17', oldIds: ['p2-f17-1', 'p2-f17-2'] },
  { id: 'p2-f20', oldIds: ['p2-f20-1', 'p2-f20-2', 'p2-f20-3'] },
  { id: 'p3-f13', oldIds: ['p3-f13-1', 'p3-f13-2'] },
  { id: 'p3-f14', oldIds: ['p3-f14-1', 'p3-f14-2'] },
  { id: 'p3-f15', oldIds: ['p3-f15-1', 'p3-f15-2'] },
  { id: 'p3-f16', oldIds: ['p3-f16-1', 'p3-f16-2'] },
  { id: 'p3-f17', oldIds: ['p3-f17-1', 'p3-f17-2'] },
  { id: 'p3-f18', oldIds: ['p3-f18-1', 'p3-f18-2'] },
  { id: 'p3-f20', oldIds: ['p3-f20-1', 'p3-f20-2'] },
] as const;

/** 右侧进度轨 / 吸顶摘要的分段大小（与算法课练习页一致） */
const SEGMENT = 10;

/** 题型固定顺序（与热力图分块一一对应） */
const KINDS: OsQuizKind[] = ['single', 'multi', 'judge', 'fill', 'essay'];

/** 题卡序号文案：从题目 id 解出原卷编号（p2-f14-1 → 填空 14-1） */
function questionHistoryTitle(paperTitle: string, qid: string, kind: OsQuizKind): string {
  const rawLabel = questionLabel(qid, kind);
  const separator = rawLabel.indexOf(' ');
  const label = separator < 0
    ? rawLabel
    : `${rawLabel.slice(0, separator)}第 ${rawLabel.slice(separator + 1)} 题`;
  return `操作系统 · ${paperTitle} · ${label}`;
}

function questionLabel(qid: string, kind: OsQuizKind): string {
  // 精品课程习题资料的题号在不同习题组中重复，额外显示习题组编号。
  const collection = qid.match(/^p5-(\d+)-[a-z](\d+)(?:-(\d+))?$/);
  if (collection) {
    const section = ['一', '二', '三', '四', '五'][Number(collection[1]) - 1] ?? collection[1];
    const sub = collection[3] ? `-${collection[3]}` : '';
    return `${OS_KIND_LABEL[kind]} ${collection[2]}${sub} · 习题${section}`;
  }
  const m = qid.match(/^[a-z]\d+-[a-z](\d+)(?:-(\d+))?$/);
  const no = m ? m[1] : '';
  const sub = m && m[2] ? `-${m[2]}` : '';
  return `${OS_KIND_LABEL[kind]} ${no}${sub}`;
}

export default function OsPaperPage() {
  const { paperId } = useParams();
  const paper = osPapers.find((p) => p.id === paperId);
  if (!paper) return <Navigate to={`${OS_BASE}/practice`} replace />;
  return <PaperInner key={paper.id} paper={paper} />;
}

function PaperInner({ paper }: { paper: OsPaper }) {
  const reduced = useReducedMotion();
  const [results, setResults] = useProgressStore<Result>(STORE_KEY);
  const books = useQuestionBooks('os');

  // 合并多空题后沿用旧记录：所有子空都答对才迁移为 right；
  // 有任一错题则保留 wrong；其余部分作答统一标为 revealed，避免误报全对。
  useEffect(() => {
    const hasLegacyProgress = LEGACY_FILL_MERGES.some(({ oldIds }) =>
      oldIds.some((id) => Object.prototype.hasOwnProperty.call(results, id)),
    );
    if (hasLegacyProgress) {
      setResults((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const { id, oldIds } of LEGACY_FILL_MERGES) {
          const values = oldIds
            .map((oldId) => next[oldId])
            .filter((value): value is Result => Boolean(value));
          if (!values.length) continue;

          if (next[id] === undefined) {
            next[id] = values.length === oldIds.length && values.every((value) => value === 'right')
              ? 'right'
              : values.includes('wrong') ? 'wrong' : 'revealed';
            changed = true;
          }
          for (const oldId of oldIds) {
            if (Object.prototype.hasOwnProperty.call(next, oldId)) {
              delete next[oldId];
              changed = true;
            }
          }
        }
        return changed ? next : prev;
      });
    }

    // 收藏本 / 错题本也从旧子题号迁移到合并后的原卷题号。
    for (const { id, oldIds } of LEGACY_FILL_MERGES) {
      const wasFavorite = oldIds.some((oldId) => books.favoriteIds.includes(oldId));
      const wasWrong = oldIds.some((oldId) => books.wrongIds.includes(oldId));
      if (wasFavorite) setQMark('os', 'fav', id, true);
      if (wasWrong) setQMark('os', 'wrong', id, true);
      for (const oldId of oldIds) {
        if (books.favoriteIds.includes(oldId)) setQMark('os', 'fav', oldId, false);
        if (books.wrongIds.includes(oldId)) setQMark('os', 'wrong', oldId, false);
      }
    }
  }, [results, setResults, books.favoriteIds, books.wrongIds]);

  const onResult = (qid: string, r: Result) => {
    setResults((s) => ({ ...s, [qid]: r }));
    books.trackResult(qid, r);
  };

  const bankOf = (k: OsQuizKind) => paper.questions.filter((q) => q.kind === k);

  // 旧版曾将部分有争议题目计入正误；改为不计分后，只保留其「已看原卷答案」状态。
  const resultFor = (q: OsPaper['questions'][number]): Result | undefined => {
    const value = results[q.id];
    return q.ungraded && value !== 'revealed' ? undefined : value;
  };

  const countFor = (k: OsQuizKind) => {
    const bank = bankOf(k);
    const done = bank.filter((q) => resultFor(q)).length;
    const right = bank.filter((q) => !q.ungraded && resultFor(q) === 'right').length;
    return { done, right };
  };

  // 整卷按原卷大题顺序铺开：左侧热力图只负责跳转，不再按题型裁剪右侧内容
  const visible = useMemo(
    () =>
      paper.sections
        .flatMap((s) => s.questionIds)
        .map((id) => paper.questions.find((q) => q.id === id))
        .filter((q): q is OsPaper['questions'][number] => Boolean(q)),
    [paper],
  );

  // 每题 → 所在大题的映射（分组渲染与右轨 tooltip 用）
  const sectionOf = useMemo(() => {
    const map = new Map<string, { title: string; no: number }>();
    paper.sections.forEach((s, i) => {
      for (const qid of s.questionIds) map.set(qid, { title: s.title, no: i + 1 });
    });
    return map;
  }, [paper]);

  // 各大题的题数（分组标题展示用）
  const sectionCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const q of visible) {
      const sec = sectionOf.get(q.id);
      if (sec) counts.set(sec.no, (counts.get(sec.no) ?? 0) + 1);
    }
    return counts;
  }, [visible, sectionOf]);

  // 热力图点击 → 跳到具体题目（整卷已全部渲染，直接滚动即可）
  const jumpToQuestion = (qid: string) => {
    const el = document.querySelector(`.practice-q[data-qid="${qid}"]`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 108;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  };

  // ?s=<题目id> 深链（搜索试题命中跳转）：题目都在页面上，等排版稳一点再定位
  const [params] = useSearchParams();
  const deepLink = params.get('s');
  useEffect(() => {
    if (!deepLink) return;
    const t = window.setTimeout(() => jumpToQuestion(deepLink), 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink, paper.id]);

  // 滚动探测：视口顶部最近的题目序号 + 是否出现置顶按钮
  const [probe, setProbe] = useState({ idx: 0, showTop: false });
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const cards = Array.from(document.querySelectorAll<HTMLElement>('.practice-q'));
      let idx = 0;
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].getBoundingClientRect().top <= 140) idx = i;
        else break;
      }
      const next = { idx: Math.min(idx, Math.max(0, visible.length - 1)), showTop: window.scrollY > TOP_BUTTON_SHOW_AT };
      setProbe((s) => (s.idx === next.idx && s.showTop === next.showTop ? s : next));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [visible.length]);
  const { idx, showTop } = probe;

  const done = paper.questions.filter((q) => resultFor(q)).length;
  const right = paper.questions.filter((q) => !q.ungraded && resultFor(q) === 'right').length;
  const total = paper.questions.length;

  // 分段导航的 tooltip 用紧凑大题名（去掉「一、」前缀）
  const stripPrefix = (t: string) => t.replace(/^[一二三四五六七八九十]+、/, '');

  // 可见列表按大题序排列，分组渲染游标
  let lastSection = 0;

  const scrollToCard = (cardIdx: number) => {
    const q = visible[cardIdx];
    if (!q) return;
    const el = document.querySelector(`.practice-q[data-qid="${q.id}"]`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 108;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  };

  const segmentCount = Math.ceil(visible.length / SEGMENT);
  const activeSeg = Math.min(Math.floor(idx / SEGMENT), Math.max(0, segmentCount - 1));
  const segSection = (k: number) => sectionOf.get(visible[k * SEGMENT]?.id ?? '')?.no ?? 0;

  const heatKinds = KINDS.filter((k) => bankOf(k).length > 0);
  // 滚动到哪一题型，左侧对应分块高亮（点击只是跳转，不切换内容）
  const activeKind: OsQuizKind | null = visible[idx]?.kind ?? null;

  // 知识点标签跳转：章号 → /os/chapter/chN?s=secId
  const tagNav = (t: OsTag) => ({
    href: `${OS_BASE}/chapter/ch${t.deck}?s=${t.sec}`,
    tip: `跳转到 ${osChapters.find((c) => c.id === `ch${t.deck}`)?.no ?? ''} · ${t.text}`,
  });

  const historyQuestion = deepLink ? paper.questions.find((question) => question.id === deepLink) : undefined;
  const historyQuestionLabel = historyQuestion
    ? questionLabel(historyQuestion.id, historyQuestion.kind).replace(/^(\S+)\s+(.+)$/, '$1第 $2 题')
    : null;
  const historyTitle = historyQuestionLabel
    ? `${paper.title} · ${historyQuestionLabel}`
    : paper.title;

  return (
    <div className="page practice-page" data-history-title={historyTitle}>
      <h1>{paper.title}</h1>
      <div className="lede">
        <p>
          {paper.source} · 共 {total} 题 · 参考答案：{paper.answerSource}。左侧热力图可切换题型、点击格子跳到具体题；
          每题附知识点标签，点击跳转课件对应位置；整卷题目全部铺开，左侧只做跳转。
        </p>
      </div>

      {/* 总进度条 */}
      <div className="pq-progress material">
        <div className="pq-progress-text">
          <span>
            总进度：<span className="pq-frag">已作答 <b>{done}</b> / {total}</span> ·{' '}
            <span className="pq-frag">
              答对{' '}
              <motion.b
                className="pq-right-num"
                key={right}
                initial={reduced ? false : { scale: 1.4, color: 'var(--ok)' }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 20 }}
              >
                {right}
              </motion.b>{' '}
              题
            </span>
          </span>
          <ClearProgress
            done={done}
            onClear={() => clearProgress(STORE_KEY, paper.questions.map((q) => q.id))}
            tip="清空本卷的全部作答进度？"
          />
        </div>
        <div className="pq-progress-bar" role="progressbar" aria-valuenow={done} aria-valuemax={total}>
          <span style={{ width: `${(done / total) * 100}%` }} />
        </div>
      </div>

      <div className="pq-layout">
        {/* 左栏：热力图即总览+导航——分块按题型，格子里是每一题；点击只跳转，右侧始终整卷铺开 */}
        <aside className="pq-rail" aria-label="题型与进度热力图">
          <div className="pq-heatblock">
            {heatKinds.map((k) => {
              const c = countFor(k);
              const short = OS_KIND_LABEL[k];
              const bank = bankOf(k);
              return (
                <div key={k} className="pq-heat" data-active={activeKind === k}>
                  <button
                    type="button"
                    className="pq-heat-label"
                    onClick={() => bank[0] && jumpToQuestion(bank[0].id)}
                    aria-label={`跳到${short}第 1 题`}
                    title={`跳到${short}第 1 题`}
                  >
                    <span className="pq-heat-kind">{short}</span>
                    <span>
                      {c.done}/{bank.length}
                    </span>
                  </button>
                  <div className="pq-heat-grid">
                    {bank.map((q) => {
                      const r = resultFor(q);
                      const state = r ?? 'none';
                      const stateText =
                        r === 'right' ? '已答对' : r === 'wrong' ? '已答错' : r === 'revealed' ? '已看答案' : '未作答';
                      return (
                        <button
                          key={q.id}
                          type="button"
                          className="pq-heat-cell"
                          data-state={state}
                          title={`${questionLabel(q.id, k)} · ${stateText}`}
                          aria-label={`${questionLabel(q.id, k)} ${stateText}`}
                          onClick={() => jumpToQuestion(q.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* 主列：整卷按原卷大题分组铺开，不随左侧点击裁剪 */}
        <div className="pq-main">
          <div className="pq-list">
            {visible.map((q) => {
              const sec = sectionOf.get(q.id);
              const showHead = sec !== undefined && sec.no !== lastSection;
              if (sec) lastSection = sec.no;
              return (
                <Fragment key={q.id}>
                  {showHead && sec && (
                    <p className="pq-group-h">
                      <b className="pq-group-no">{OS_KIND_LABEL[q.kind]}</b>
                      {sec.title} · {sectionCounts.get(sec.no) ?? 0} 题
                    </p>
                  )}
                  <PracticeCard
                    quiz={q}
                    label={questionLabel(q.id, q.kind)}
                    historyTitle={questionHistoryTitle(paper.title, q.id, q.kind)}
                    result={resultFor(q)}
                    questionNotice={q.notice}
                    questionNoticeLabel={q.noticeLabel}
                    ungraded={q.ungraded}
                    onResult={onResult}
                    tagNav={tagNav}
                    favorite={{ on: books.favorited(q.id), onToggle: () => books.toggleFavorite(q.id) }}
                  />
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* 本卷报告：作答数据图表化，随作答实时更新（整卷未作答时不渲染） */}
      <PracticeReport
        title="本卷报告"
        questions={paper.questions.filter((q) => !q.ungraded)}
        results={results}
        deckMeta={shellDeckMeta({ deckKey: 'os', chapters: osChapters })}
        tagNav={tagNav}
      />

      {/* 右侧进度轨：每 10 题一段，点击跳转（仅宽屏） */}
      <AnimatePresence>
        {segmentCount > 1 && (
          <nav className="pq-track" aria-label="题目分段导航">
            {Array.from({ length: segmentCount }, (_, k) => (
              <button
                key={k}
                type="button"
                className={`pq-track-seg${k === activeSeg ? ' active' : ''}`}
                title={`第 ${k * SEGMENT + 1}–${Math.min((k + 1) * SEGMENT, visible.length)} 题${segSection(k) ? ` · ${stripPrefix(paper.sections[segSection(k) - 1].title)}` : ''}`}
                onClick={() => scrollToCard(k * SEGMENT)}
              >
                <i />
                <span>{k * SEGMENT + 1}</span>
              </button>
            ))}
          </nav>
        )}
      </AnimatePresence>

      {/* 置顶按钮 */}
      <MotionTopButton show={showTop} reduced={reduced} className="pq-top" onClick={scrollToTop} />

    </div>
  );
}
