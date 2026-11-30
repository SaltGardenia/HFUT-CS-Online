import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { NET_BASE } from '../../courses/registry';
import { netPapers, netExamPapers, netUnofficialPapers, netChapters } from '../../content/net';
import { IconArrowRight } from '../../components/icons';
import { BookCards } from '../../components/practice/books';
import ExamInsights from '../../components/practice/ExamInsights';
import PracticeReport from '../../components/practice/report/PracticeReport';
import { useProgressStore } from '../../lib/sync';
import { chapterNamesFrom } from '../../lib/exam-insights';
import { NET_PRACTICE_STORE_KEY, netPaperStats, type NetResult } from './netPracticeState';

/** 计网的题型标签与算法课一致 */
const NET_KIND_LABEL: Record<string, string> = {
  single: '单选',
  multi: '多选',
  judge: '判断',
  fill: '填空',
  essay: '解答',
};
const NET_KINDS: (keyof typeof NET_KIND_LABEL)[] = ['single', 'multi', 'judge', 'fill', 'essay'];

/** 卡片小字只留题型信息 */
function netKindSummary(paper: { questions: { kind: string }[] }): string {
  return NET_KINDS.filter((k) => paper.questions.some((q) => q.kind === k))
    .map((k) => `${NET_KIND_LABEL[k]} ${paper.questions.filter((q) => q.kind === k).length}`)
    .join(' · ');
}

/** 「计算机网络」在线练习 · 试卷列表：多份试卷先选卷，再进入答题页 */
export default function NetPracticeListPage() {
  const reduced = useReducedMotion();
  const [results] = useProgressStore<NetResult>(NET_PRACTICE_STORE_KEY);

  return (
    <div className="page net-practice-page">
      <h1>在线练习</h1>

      <ExamInsights
        papers={netExamPapers}
        weakPapers={netPapers}
        kindLabel={NET_KIND_LABEL}
        tagHref={(deck, sec) => `${NET_BASE}/deck/ch${deck}?s=${sec}`}
        chapterNames={chapterNamesFrom(netChapters)}
        progress={results}
        resultKey={(paperId, qid) => `${paperId}:${qid}`}
      />

      <BookCards base={NET_BASE} course="net" />

      {[
        { title: '历年试卷', papers: netExamPapers },
        { title: '非官方练习卷', papers: netUnofficialPapers },
      ].map(({ title, papers }) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          <div className="net-paper-grid">
        {papers.map((p, i) => {
          const { done, right, total: n } = netPaperStats(p.id, results);
          return (
            <motion.div
              key={p.id}
              initial={reduced ? undefined : { opacity: 0, y: 10 }}
              animate={reduced ? undefined : { opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.24, delay: Math.min(i * 0.04, 0.2), ease: [0.25, 0.1, 0.25, 1] }}
            >
              <Link to={`${NET_BASE}/practice/${p.id}`} className="net-paper-card material" aria-label={`进入 ${p.title}`}>
                <span className="net-paper-title">{p.title}</span>
                <span className="net-paper-source">{netKindSummary(p)}</span>
                <span className="net-paper-progress">
                  已作答 {done} / {n} · 答对 {right} 题
                  <i aria-hidden="true">
                    <span style={{ width: `${(done / n) * 100}%` }} />
                  </i>
                </span>
                <IconArrowRight size={15} className="net-paper-go" />
              </Link>
            </motion.div>
          );
        })}
          </div>
        </section>
      ))}

      {/* 全部习题报告：历年卷及非官方练习卷，随作答实时更新；本课进度键带卷前缀。 */}
      <PracticeReport
        title="全部习题报告"
        questions={netPapers.flatMap((p) => p.questions.map((q) => ({ ...q, id: `${p.id}:${q.id}` })))}
        results={results}
        deckMeta={(deck) => ({ name: `第 ${deck} 章`, color: `var(--net${deck}, var(--deck-accent))` })}
        tagNav={(t) => ({
          href: `${NET_BASE}/deck/ch${t.deck}?s=${t.sec}`,
          tip: `跳转到 第 ${t.deck} 章 · ${t.text}`,
        })}
      />

    </div>
  );
}
