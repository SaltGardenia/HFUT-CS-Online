import { Fragment, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { SE_BASE } from '../courses/registry';
import { seChapters, sePapers, SE_KIND_LABEL } from '../content/se';
import type { SePaper, SeQuizKind, SeTag } from '../content/se';
import PracticeCard from '../components/practice/PracticeCard';
import PracticeReport from '../components/practice/report/PracticeReport';
import { shellDeckMeta } from '../components/practice/report/aggregates';
import ClearProgress from '../components/practice/ClearProgress';
import { clearProgress, useProgressStore } from '../lib/sync';
import { useQuestionBooks } from '../lib/questionBooks';
import { MotionTopButton, scrollToTop, TOP_BUTTON_SHOW_AT } from '../components/TopButton';

/** 作答结果的持久化 key（软件工程课程独立于算法课/OS/DB 课的进度存储） */
const STORE_KEY = 'se-practice-progress-v1';
type Result = 'right' | 'wrong' | 'revealed';

/** 右侧进度轨 / 吸顶摘要的分段大小（与算法课练习页一致） */
const SEGMENT = 10;

/** 题型固定顺序（与热力图分块一一对应） */
const KINDS: SeQuizKind[] = ['single', 'multi', 'judge', 'fill', 'essay'];

/** 题卡序号文案：从题目 id 解出原卷编号（p2-f14-1 → 填空 14-1） */
function questionLabel(qid: string, kind: SeQuizKind): string {
  const m = qid.match(/^[a-z]\d+-[a-z](\d+)(?:-(\d+))?$/);
  const no = m ? m[1] : '';
  const sub = m && m[2] ? `-${m[2]}` : '';
  return `${SE_KIND_LABEL[kind]} ${no}${sub}`;
}

export default function SePaperPage() {
  const { paperId } = useParams();
  const paper = sePapers.find((p) => p.id === paperId);
  if (!paper) return <Navigate to={`${SE_BASE}/practice`} replace />;
  return <PaperInner key={paper.id} paper={paper} />;
}

function PaperInner({ paper }: { paper: SePaper }) {
  const reduced = useReducedMotion();
  const [results, setResults] = useProgressStore<Result>(STORE_KEY);
  const books = useQuestionBooks('se');
  const onResult = (qid: string, r: Result) => {
    setResults((s) => ({ ...s, [qid]: r }));
    books.trackResult(qid, r);
  };

  const bankOf = (k: SeQuizKind) => paper.questions.filter((q) => q.kind === k);

  const countFor = (k: SeQuizKind) => {
    const bank = bankOf(k);
    const done = bank.filter((q) => results[q.id]).length;
    const right = bank.filter((q) => results[q.id] === 'right').length;
    return { done, right };
  };

  // 整卷按原卷大题顺序铺开：左侧热力图只负责跳转，不再按题型裁剪右侧内容
  const visible = useMemo(
    () =>
      paper.sections
        .flatMap((s) => s.questionIds)
        .map((id) => paper.questions.find((q) => q.id === id))
        .filter((q): q is SePaper['questions'][number] => Boolean(q)),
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

  const done = paper.questions.filter((q) => results[q.id]).length;
  const right = paper.questions.filter((q) => results[q.id] === 'right').length;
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
  const activeKind: SeQuizKind | null = visible[idx]?.kind ?? null;

  // 知识点标签跳转：章号 → /se/deck/deckN?s=secId（14 = 课程设计 → /se/deck/cd）
  const tagNav = (t: SeTag) => ({
    href: `${SE_BASE}/deck/${t.deck === 14 ? 'cd' : `deck${t.deck}`}?s=${t.sec}`,
    tip: `跳转到 ${seChapters.find((c) => c.id === (t.deck === 14 ? 'cd' : `deck${t.deck}`))?.no ?? ''} · ${t.text}`,
  });

  return (
    <div className="page practice-page">
      <h1>{paper.title}</h1>
      <div className="lede">
        <p>
          {paper.source} · 共 {total} 题 · 参考答案：{paper.answerSource}。左侧热力图只做跳转、点击格子跳到具体题，整卷题目全部铺开；
          每题附知识点标签，点击跳转课件对应位置。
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
              const bank = bankOf(k);
              const c = countFor(k);
              const short = SE_KIND_LABEL[k];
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
                      {c.done}/{bankOf(k).length}
                    </span>
                  </button>
                  <div className="pq-heat-grid">
                    {bankOf(k).map((q) => {
                      const r = results[q.id];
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

        {/* 主列：题目列表（按原卷大题分组） */}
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
                      <b className="pq-group-no">{SE_KIND_LABEL[q.kind]}</b>
                      {sec.title} · {sectionCounts.get(sec.no) ?? 0} 题
                    </p>
                  )}
                  <PracticeCard
                    quiz={q}
                    label={questionLabel(q.id, q.kind)}
                    result={results[q.id]}
                    onResult={onResult}
                    favorite={{ on: books.favorited(q.id), onToggle: () => books.toggleFavorite(q.id) }}
                    tagNav={tagNav}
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
        questions={paper.questions}
        results={results}
        deckMeta={shellDeckMeta({ deckKey: 'se', chapters: seChapters })}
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
