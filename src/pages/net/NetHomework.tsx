import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ClearProgress from '../../components/practice/ClearProgress';
import PracticeCard from '../../components/practice/PracticeCard';
import { NET_BASE } from '../../courses/registry';
import { netChapters } from '../../content/net';
import type { PracticeQuestion } from '../../content/practice';
import type { NetHomeworkQuestion } from '../../content/net/homework';
import { scrollToId } from '../../lib/scroll';
import { networkHomeworkHistoryTitle } from '../../content/net/history';
import {
  homeworkId, loadHomeworkResults, NET_HOMEWORK_STORE_KEY,
  type HomeworkResult, type HomeworkResults,
} from './netHomeworkState';

/** 原文件答案为纯文本；转入网站可信 HTML 题卡前必须转义。 */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** 按共享 PracticeQuestion 契约转换，不复制一套题卡 DOM/CSS。 */
function toPracticeQuestion(chapterNo: number, q: NetHomeworkQuestion): PracticeQuestion {
  const chapter = netChapters.find((item) => item.id === `ch${chapterNo}`);
  const knowledge = chapter?.toc.find((item) => item.id === q.related)?.text ?? '相关知识点';
  return {
    id: homeworkId(chapterNo, q.no),
    kind: 'essay',
    question: escapeHtml(q.title),
    answer: q.teacherHtml ?? (q.teacher ? `<p>${escapeHtml(q.teacher).replace(/\n/g, '<br />')}</p>` : q.reference),
    explanation: q.teacher ? q.reference : '',
    tags: [{ deck: chapterNo, sec: q.related, text: knowledge }],
  };
}

/** 章节课后习题直接使用所有课程公用的 PracticeCard。 */
export default function NetHomework({
  chapterNo,
  questions,
  onJumpToQuestion,
}: {
  chapterNo: number;
  questions: NetHomeworkQuestion[];
  onJumpToQuestion?: (id: string) => void;
}) {
  const [results, setResults] = useState<HomeworkResults>(() => loadHomeworkResults());

  useEffect(() => {
    try {
      localStorage.setItem(NET_HOMEWORK_STORE_KEY, JSON.stringify(results));
    } catch {
      /* 浏览器拒绝本地存储时，保留当前页面的交互能力 */
    }
  }, [results]);

  const onResult = (id: string, result: HomeworkResult | null) => setResults((previous) => {
    const next = { ...previous };
    if (result === null) delete next[id];
    else next[id] = result;
    return next;
  });

  const chapterResults = questions.map((question) => results[homeworkId(chapterNo, question.no)]);
  const seen = chapterResults.filter(Boolean).length;
  const mastered = chapterResults.filter((result) => result === 'right').length;
  const revisit = chapterResults.filter((result) => result === 'wrong').length;

  const clearChapter = () => {
    setResults((previous) => {
      const next = { ...previous };
      questions.forEach((question) => delete next[homeworkId(chapterNo, question.no)]);
      return next;
    });
  };

  const jumpToQuestion = (no: number) => {
    const id = `sec-ch${chapterNo}-hw-${no}`;
    if (onJumpToQuestion) onJumpToQuestion(id);
    else scrollToId(id);
  };

  const tagNav = (tag: { deck: number; sec: string; text: string }) => ({
    href: `${NET_BASE}/deck/ch${tag.deck}?s=${tag.sec}`,
    tip: `跳转到 第 ${tag.deck} 章 · ${tag.text}`,
  });

  return (
    <section className="net-hw-section" aria-label={`第${chapterNo}章作业`}>
      <h2 id={`sec-ch${chapterNo}-homework`}>本章作业 · {questions.length} 题</h2>
      <p className="net-hw-intro">本章按原题编号整理。原文件答案按作业资料文字转录；补充参考解析单独列示。可自评掌握情况，进度保存在当前浏览器。</p>
      {questions.length > 0 && (
        <div className="pq-progress material net-hw-progress">
          <div className="pq-progress-text">
            <span>
              本章进度：<span className="pq-frag">已查看 <b>{seen}</b> / {questions.length}</span> ·{' '}
              <span className="pq-frag">已掌握 <b>{mastered}</b> 题</span> ·{' '}
              <span className="pq-frag">需复习 <b>{revisit}</b> 题</span>
            </span>
            <ClearProgress
              done={seen}
              onClear={clearChapter}
              label="清空本章进度"
              tip={`清空第 ${chapterNo} 章全部 ${questions.length} 道题的查看与自评记录？其他章节不受影响。`}
            />
          </div>
          <div className="pq-progress-bar" role="progressbar"
            aria-label={`第${chapterNo}章作业已查看进度`}
            aria-valuemin={0} aria-valuenow={seen} aria-valuemax={questions.length}>
            <span style={{ width: `${(seen / questions.length) * 100}%` }} />
          </div>
          <div className="pq-heat net-hw-heat">
            <div className="pq-heat-label"><span className="pq-heat-kind">本章题目</span><span>{seen}/{questions.length}</span></div>
            <div className="pq-heat-grid" aria-label="本章作业进度热力图">
              {questions.map((question) => {
                const result = results[homeworkId(chapterNo, question.no)];
                const stateText = result === 'right' ? '已掌握' : result === 'wrong' ? '需复习'
                  : result === 'revealed' ? '已看答案' : '未查看';
                return (
                  <button key={question.no} type="button" className="pq-heat-cell"
                    data-state={result ?? 'none'}
                    title={`第 ${question.no} 题 · ${stateText}`}
                    aria-label={`第 ${question.no} 题 ${stateText}`}
                    onClick={() => jumpToQuestion(question.no)} />
                );
              })}
            </div>
          </div>
        </div>
      )}
      {questions.length === 0 ? (
        <div className="net-hw-empty material">
          <p>现有作业资料中<strong>没有单列第 {chapterNo} 章的作业</strong>，因此不将自编题误标为教师布置。</p>
          <p>可继续阅读本章 DNS、邮件协议和 HTTP，并用历年试卷自测。</p>
          <Link to={`${NET_BASE}/practice`}>前往在线练习</Link>
        </div>
      ) : questions.map((question) => {
        const id = homeworkId(chapterNo, question.no);
        const result = results[id];
        return (
          <PracticeCard
            key={id}
            quiz={toPracticeQuestion(chapterNo, question)}
            label={`简答 ${question.no}`}
            historyTitle={networkHomeworkHistoryTitle(chapterNo, question.no)}
            result={result}
            onResult={onResult}
            tagNav={tagNav}
            tagDeckKey={() => 'net'}
            essayOptions={{
              anchorId: `sec-ch${chapterNo}-hw-${question.no}`,
              revealLabel: '查看参考答案与解析',
              answerLabel: question.teacherHtml ? '原文件答案（表格整理）' : question.teacher ? '原文件答案（文字转录）' : '参考答案与解析',
              diagram: question.diagram,
              explanationLabel: '补充参考答案与解析',
              sourceNote: question.teacher ? undefined : '原作业文件未附教师答案；以下为独立编写的参考解答。',
              attention: question.attention,
              statusLabels: { right: '已掌握', wrong: '需复习', revealed: '已看答案' },
              review: { onChange: (value) => onResult(id, value) },
              onReset: () => onResult(id, null),
            }}
          />
        );
      })}
    </section>
  );
}
