import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ALGO_BASE } from '../../courses/registry';
import type { PracticeQuestion, PracticeTag } from '../../content/practice';
import { decodeEntities } from '../../lib/text';
import { isBlankCorrect, parseFillAnswer } from '../../lib/quizFill';
import { setHistoryEntryTitle } from '../../lib/navigationHistory';
import { MathBlock, MathInline } from './MathContent';
import ProbabilityQuestionNotes from './ProbabilityQuestionNotes';
import { IconArrowRight, IconCheck, IconChevronDown, IconReset, IconStar, IconX } from '../icons';

interface EssayOptions {
  /** 章节页标题锚点；使用 h3 以保留目录高亮和滚动定位。 */
  anchorId?: string;
  revealLabel?: string;
  answerLabel?: string;
  explanationLabel?: string;
  sourceNote?: string;
  attention?: string | null;
  /** 题干配图，可信 HTML；答案揭晓之前即可见。 */
  diagram?: string;
  statusLabels?: { right: string; wrong: string; revealed: string };
  /** 主观题自评可复用进度结果，不表示机器判分。 */
  review?: { onChange: (result: 'right' | 'wrong') => void };
  /** 允许章节练习清理持久化记录。 */
  onReset?: () => void;
}

interface Props {
  quiz: PracticeQuestion;
  /** 展示序号文案，如「单选 12」 */
  label: string;
  /** 答题前显示的题目核对/歧义提示。 */
  questionNotice?: string;
  questionNoticeLabel?: string;
  /** 无可靠唯一答案时只允许查看原卷答案，不进行自动判分。 */
  ungraded?: boolean;
  /** 已保存的作答结果（用于列表级状态点） */
  result?: 'right' | 'wrong' | 'revealed';
  /** 作答结果上报：right / wrong / revealed（直接看答案） */
  onResult: (qid: string, result: 'right' | 'wrong' | 'revealed') => void;
  /** 知识点标签 → 跳转目标；缺省为算法课（第 N 讲 ?s=） */
  tagNav?: (t: PracticeTag) => { href: string; tip: string };
  /** 点击知识点标签时，回填当前历史条目的来源题目标题。 */
  historyTitle?: string;
  /** 标签主题色的 data-deck 取值；缺省为算法课的 deckN（计网课传 () => 'net'） */
  tagDeckKey?: (deck: number) => string;
  /** 仅主观题的来源、锚点及自评扩展；其他课程默认行为不变。 */
  essayOptions?: EssayOptions;
  /** 收藏本交互：传入才渲染右上角收藏按钮（qid 用各课进度键的题目 id） */
  favorite?: { on: boolean; onToggle: () => void };
  /** 书页的角标动作（错题本页：移出错题本），与收藏按钮同排 */
  cornerAction?: { label: string; onClick: () => void };
  /** 为概率论题目启用 KaTeX 渲染。 */
  math?: boolean;
  /** 仅概率论题卡启用私人笔记。 */
  notesCourse?: string;
  /** 填空题只展示原题库的完整推导，不进行字符串判分。 */
  revealOnly?: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
/** 展示层排版：把纯文本写法的 ^上标 / _下标 转成 sup/sub（不改题库源文本） */
function prettyMath(html: string | null | undefined): string {
  return (html ?? '')
    .replace(/\^\(([^()<>]+)\)/g, '<sup>$1</sup>')
    .replace(/\^(-?[0-9]+(?:\.[0-9]+)?|[a-z])(?![a-zA-Z0-9])/g, '<sup>$1</sup>')
    .replace(/([a-zA-Z0-9）)])_([a-zA-Z0-9]+)(?![a-zA-Z0-9])/g, '$1<sub>$2</sub>');
}

/** 在线练习题卡：与 QuizCard 同一套交互语言，外加可跳转的知识点标签与简答题支持 */
export default function PracticeCard({
  quiz,
  label,
  questionNotice,
  questionNoticeLabel,
  ungraded = false,
  result,
  onResult,
  tagNav,
  /** 点击知识点标签时，回填当前历史条目的来源题目标题。 */
  historyTitle,
  tagDeckKey,
  essayOptions,
  favorite,
  cornerAction,
  math = false,
  notesCourse,
  revealOnly: revealOnlyOverride,
}: Props) {
  const revealOnly = revealOnlyOverride ?? quiz.revealOnly ?? false;
  const navigate = useNavigate();
  const [pulse, setPulse] = useState(false);

  const correctLetters = useMemo<string[]>(() => {
    if (quiz.kind === 'single' || quiz.kind === 'multi') return (quiz.answer ?? '').split('、');
    if (quiz.kind === 'judge') {
      const idx = (quiz.options ?? []).findIndex((o) => decodeEntities(o).trim() === (quiz.answer ?? ''));
      return idx >= 0 ? [LETTERS[idx]] : [];
    }
    return [];
  }, [quiz]);

  const fillAnswerGroups = useMemo(
    () => (quiz.kind === 'fill' ? parseFillAnswer(quiz.answer ?? '', quiz.question ?? '') : []),
    [quiz],
  );
  const fillAnswerText = useMemo(
    () => fillAnswerGroups.length > 1
      ? fillAnswerGroups.map((answers, index) => `第 ${index + 1} 空：${answers.join(' / ')}`).join('；')
      : decodeEntities(quiz.answer ?? ''),
    [fillAnswerGroups, quiz.answer],
  );

  // KaTeX 定界符内的 ^ / _ 属于公式语法，不能再经过普通文本上标/下标替换。
  const questionHtml = useMemo(() => math ? (quiz.question ?? '') : prettyMath(quiz.question), [quiz, math]);
  const optionsHtml = useMemo(() => (quiz.options ?? []).map((value) => math ? (value ?? '') : prettyMath(value)), [quiz, math]);
  const answerHtml = useMemo(() => math ? (quiz.answer ?? '') : prettyMath(quiz.answer), [quiz, math]);
  const explanationHtml = useMemo(() => math ? (quiz.explanation ?? '') : prettyMath(quiz.explanation), [quiz, math]);

  // 挂载时从已保存结果恢复判分态：状态点与卡片内容同源，不出现「红点 + 未作答」的矛盾
  // （上次具体选了什么没有存，答错的卡片恢复为展示正确答案 + 红色状态点）
  const [picked, setPicked] = useState<string[]>(() => (result === 'right' || result === 'wrong' ? correctLetters : []));
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<'right' | 'wrong' | null>(() =>
    result === 'right' || result === 'wrong' ? result : null,
  );
  const [revealed, setRevealed] = useState(() => result === 'revealed');
  const [fillInputs, setFillInputs] = useState<string[]>(() => fillAnswerGroups.map(() => ''));
  const fillInputRefs = useRef<HTMLInputElement[]>([]);
  const [fillWrong, setFillWrong] = useState(() => result === 'wrong');

  // 章末主观题的「清空本章进度」来自外层：仅在记录被删除时复位卡片，
  // 其它课程的默认交互完全不受影响；状态变更无需卸载卡片，保留展开动画。
  useEffect(() => {
    if (essayOptions?.review && result === undefined) {
      setSubmitted(null);
      setRevealed(false);
    }
  }, [result]); // eslint-disable-line react-hooks/exhaustive-deps

  // 判分脉冲动画结束后摘掉标记
  useEffect(() => {
    if (!pulse) return;
    const t = window.setTimeout(() => setPulse(false), 380);
    return () => window.clearTimeout(t);
  }, [pulse]);

  const isEssay = quiz.kind === 'essay';
  const isFill = quiz.kind === 'fill' && !revealOnly;
  const QuestionTag = essayOptions?.anchorId ? 'h3' : 'p';
  const showExplanation = submitted !== null || revealed;
  const effectiveStatus = isEssay && essayOptions?.review ? result : submitted;
  const cls = effectiveStatus === 'right' ? ' answered-right' : effectiveStatus === 'wrong' ? ' answered-wrong' : '';
  const statusText = result === 'right' ? essayOptions?.statusLabels?.right ?? '已答对'
    : result === 'wrong' ? essayOptions?.statusLabels?.wrong ?? '已答错'
      : essayOptions?.statusLabels?.revealed ?? '已看答案';
  const locked = submitted !== null || revealed;

  const pick = (letter: string) => {
    if (locked || ungraded) return;
    if (quiz.kind === 'multi') {
      setPicked((p) => (p.includes(letter) ? p.filter((l) => l !== letter) : [...p, letter]));
      return;
    }
    setPicked([letter]);
    setWrongPicks([]);
  };

  const submitAnswer = () => {
    if (locked || ungraded || picked.length === 0) return;
    if (quiz.kind === 'multi') {
      const ok = picked.length === correctLetters.length && correctLetters.every((l) => picked.includes(l));
      setSubmitted(ok ? 'right' : 'wrong');
      if (!ok) setWrongPicks(picked.filter((l) => !correctLetters.includes(l)));
      setPulse(true);
      onResult(quiz.id, ok ? 'right' : 'wrong');
      return;
    }
    const ok = picked[0] === correctLetters[0];
    setSubmitted(ok ? 'right' : 'wrong');
    if (!ok) setWrongPicks(picked.filter((l) => !correctLetters.includes(l)));
    setPulse(true);
    onResult(quiz.id, ok ? 'right' : 'wrong');
  };

  const checkFill = () => {
    if (!fillInputs.some((value) => value.trim())) return;
    // 多空按题干位置逐一判定，不能把两个空的答案互换。
    const ok = fillAnswerGroups.length > 0
      && fillAnswerGroups.every((accepted, index) => isBlankCorrect(fillInputs[index] ?? '', accepted));
    setSubmitted(ok ? 'right' : 'wrong');
    setFillWrong(!ok);
    setPulse(true);
    onResult(quiz.id, ok ? 'right' : 'wrong');
  };

  const reveal = () => {
    if (locked) return;
    setRevealed(true);
    onResult(quiz.id, 'revealed');
  };

  const reset = () => {
    setPicked([]);
    setWrongPicks([]);
    setSubmitted(null);
    setRevealed(false);
    setFillInputs(fillAnswerGroups.map(() => ''));
    fillInputRefs.current = [];
    setFillWrong(false);
    essayOptions?.onReset?.();
  };

  const optionState = (letter: string): string => {
    if (ungraded) return '';
    if (submitted === 'right' && correctLetters.includes(letter)) return 'correct';
    if (wrongPicks.includes(letter)) return 'wrong';
    if (submitted === 'wrong' && correctLetters.includes(letter)) return 'correct';
    if (picked.includes(letter)) return 'selected';
    if (submitted !== null && !correctLetters.includes(letter) && !picked.includes(letter)) return 'dim';
    if (revealed && correctLetters.includes(letter)) return 'correct';
    if (revealed && !correctLetters.includes(letter)) return 'dim';
    return '';
  };

  return (
    <div
      className={`quiz practice-q${cls}${pulse ? ' pq-pulse' : ''}${favorite || cornerAction ? ' pq-has-corner' : ''}${cornerAction ? ' pq-has-action' : ''}`}
      data-qid={quiz.id}
      data-result={result}
    >
      {/* 右上角：已作答状态点（列表扫读用）+ 收藏 / 书页角标动作 */}
      {(result || favorite || cornerAction) && (
        <div className="pq-corner">
          {result && (
            <span className="pq-status" data-result={result} aria-label={statusText} title={statusText}>
              {result === 'right' && <IconCheck size={11} />}
              {result === 'wrong' && <IconX size={11} />}
            </span>
          )}
          {cornerAction && (
            <button type="button" className="pq-corner-btn" onClick={cornerAction.onClick}>
              {cornerAction.label}
            </button>
          )}
          {favorite && (
            <button
              type="button"
              className={`pq-fav${favorite.on ? ' on' : ''}`}
              aria-pressed={favorite.on}
              aria-label={favorite.on ? '取消收藏' : '收藏本题'}
              title={favorite.on ? '取消收藏' : '收藏本题'}
              onClick={favorite.onToggle}
            >
              <IconStar size={15} />
            </button>
          )}
        </div>
      )}

      {math ? (
        <div
          className={`quiz-q${essayOptions?.anchorId ? ' pq-question-heading' : ''}`}
          id={essayOptions?.anchorId}
          role={essayOptions?.anchorId ? 'heading' : undefined}
          aria-level={essayOptions?.anchorId ? 3 : undefined}
        >
          <span className="pq-kind" data-kind={quiz.kind}>
            {label}
          </span>
          <MathBlock html={questionHtml} enabled={math} />
        </div>
      ) : (
        <QuestionTag className={`quiz-q${essayOptions?.anchorId ? ' pq-question-heading' : ''}`} id={essayOptions?.anchorId}>
          <span className="pq-kind" data-kind={quiz.kind}>
            {label}
          </span>
          <span dangerouslySetInnerHTML={{ __html: questionHtml }} />
        </QuestionTag>
      )}
      {questionNotice && (
        <p className="quiz-note pq-question-notice">
          <strong>{questionNoticeLabel ?? (ungraded ? '题目歧义' : '审题提示')}：</strong>
          {questionNotice}
          {ungraded && <span> 本题不参与自动判分；下方原卷答案仅供追溯。</span>}
        </p>
      )}
      {isEssay && essayOptions?.diagram && (
        <div className="pq-question-diagram" dangerouslySetInnerHTML={{ __html: essayOptions.diagram }} />
      )}
      {isEssay && essayOptions?.attention && (
        <p className="quiz-note"><strong>题目核对：</strong>{essayOptions.attention}</p>
      )}

      {!isEssay && !isFill && (
        <ul className="quiz-opt">
          {optionsHtml.map((o, i) => {
            const letter = LETTERS[i];
            const st = optionState(letter);
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`opt-btn${st ? ' ' + st : ''}`}
                  disabled={locked || ungraded}
                  onClick={() => pick(letter)}
                >
                  <span className="opt-key">{letter}</span>
                  <MathInline html={o} enabled={math} />
                  {st === 'correct' && (
                    <motion.span
                      className="opt-mark"
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 560, damping: 22 }}
                      style={{ marginLeft: 'auto', color: 'var(--ok)', display: 'inline-flex' }}
                    >
                      <IconCheck size={16} />
                    </motion.span>
                  )}
                  {st === 'selected' && (
                    <motion.span
                      className="opt-mark"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                      style={{ marginLeft: 'auto', color: 'var(--ink-3)', display: 'inline-flex' }}
                    >
                      <IconCheck size={15} />
                    </motion.span>
                  )}
                  {st === 'wrong' && (
                    <motion.span
                      className="opt-mark"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 560, damping: 22 }}
                      style={{ marginLeft: 'auto', color: 'var(--hot)', display: 'inline-flex' }}
                    >
                      <IconX size={16} />
                    </motion.span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {(quiz.kind === 'single' || quiz.kind === 'multi' || quiz.kind === 'judge') && !locked && (
        <div className="quiz-actions">
          {!ungraded && (
            <button className="btn primary" disabled={picked.length === 0} onClick={submitAnswer}>
              {quiz.kind === 'multi' ? `提交答案（${picked.length} 项）` : '提交答案'}
            </button>
          )}
          <button className="btn" onClick={reveal}>
            {ungraded ? '查看原卷答案（不计分）' : '直接看答案'}
          </button>
        </div>
      )}

      {quiz.kind === 'fill' && revealOnly && !locked && (
        <div className="quiz-actions">
          <button className="btn pq-disclose" onClick={reveal}>
            查看参考答案与解题步骤
            <IconChevronDown size={14} />
          </button>
        </div>
      )}

      {isFill && !locked && (
        <>
          <div className="quiz-fill">
            {fillInputs.length > 1 ? (
              <div className="quiz-fill-fields">
                {fillInputs.map((value, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      if (el) fillInputRefs.current[index] = el;
                    }}
                    value={value}
                    placeholder={`第 ${index + 1} 空`}
                    onChange={(e) => {
                      const next = fillInputs.slice();
                      next[index] = e.target.value;
                      setFillInputs(next);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return;
                      e.preventDefault();
                      if (index < fillInputs.length - 1) fillInputRefs.current[index + 1]?.focus();
                      else checkFill();
                    }}
                    aria-label={`第 ${index + 1} 空答案`}
                  />
                ))}
              </div>
            ) : (
              <input
                value={fillInputs[0] ?? ''}
                placeholder="输入你的答案…"
                onChange={(e) => setFillInputs([e.target.value])}
                onKeyDown={(e) => e.key === 'Enter' && checkFill()}
                aria-label="填空答案"
              />
            )}
            <button className="btn primary" onClick={checkFill}>
              检查
            </button>
            <button className="btn" onClick={reveal}>
              显示答案
            </button>
          </div>
          {fillWrong && <p className="quiz-note">不完全一致——请逐空核对，答案需要与对应空位匹配。</p>}
        </>
      )}

      {isEssay && !locked && (
        <div className="quiz-actions">
          <button className="btn pq-disclose" onClick={reveal}>
            {essayOptions?.revealLabel ?? '查看参考答案与评分要点'}
            <IconChevronDown size={14} />
          </button>
        </div>
      )}

      {(locked || (isEssay && revealed)) && (
        <div className="quiz-actions">
          <button className="btn" onClick={reset}>
            <IconReset size={14} />
            重做
          </button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {showExplanation && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ overflow: 'hidden' }}
          >
            {isEssay ? (
              <>
                <div className="quiz-a pq-answer">
                  <b>{essayOptions?.answerLabel ?? '参考答案'}</b>
                  {essayOptions?.sourceNote && <p className="quiz-note">{essayOptions.sourceNote}</p>}
                  <MathBlock html={answerHtml} enabled={math} className="pq-answer-body" />
                </div>
                {explanationHtml.trim() && (
                  <div className="pq-rubric">
                    <b>{essayOptions?.explanationLabel ?? '解析与评分要点'}</b>
                    <MathBlock html={explanationHtml} enabled={math} className="pq-answer-body" />
                  </div>
                )}
              </>
            ) : revealOnly ? (
              <div className="quiz-a pq-answer">
                <b>参考答案与解题步骤</b>
                <MathBlock html={answerHtml} enabled={math} className="pq-answer-body" />
                {explanationHtml.trim() && (
                  <div className="pq-rubric">
                    <b>秒解大招</b>
                    <MathBlock html={explanationHtml} enabled={math} className="pq-answer-body" />
                  </div>
                )}
              </div>
            ) : math ? (
              <div className="quiz-a">
                <b>{ungraded ? '原卷答案（不计分）：' : '答案：'}{fillAnswerText}</b>
                <MathBlock html={explanationHtml} enabled={math} />
              </div>
            ) : (
              <div className="quiz-a">
                <b>{ungraded ? '原卷答案（不计分）：' : '答案：'}{fillAnswerText}</b>
                <span dangerouslySetInnerHTML={{ __html: explanationHtml }} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isEssay && essayOptions?.review && showExplanation && (
        <div className="pq-review" role="group" aria-label="掌握情况自评">
          <span>自评掌握情况</span>
          <button type="button" className="btn" aria-pressed={result === 'right'} onClick={() => essayOptions.review?.onChange('right')}>
            <IconCheck size={14} /> 已掌握
          </button>
          <button type="button" className="btn" aria-pressed={result === 'wrong'} onClick={() => essayOptions.review?.onChange('wrong')}>
            <IconX size={14} /> 需复习
          </button>
        </div>
      )}

      {/* 知识点标签与共用问问 AI 入口；仅提供公开题面，不传作答、答案或解析。 */}
      <div className="pq-tags" aria-label="知识点标签与题目辅助工具">
        {quiz.tags.map((t) => {
          const nav = tagNav?.(t) ?? {
            href: `${ALGO_BASE}/deck/deck${t.deck}?s=${t.sec}`,
            tip: `跳转到 第 ${t.deck} 讲 · ${decodeEntities(t.text)}`,
          };
          return (
            <button
              key={`${t.deck}-${t.sec}-${t.text}`}
              type="button"
              className="ptag"
              data-deck={tagDeckKey ? tagDeckKey(t.deck) : `deck${t.deck}`}
              data-section-id={t.sec}
              data-tip={nav.tip}
              title={nav.tip}
              onClick={() => {
                if (historyTitle) setHistoryEntryTitle(historyTitle);
                navigate(nav.href);
              }}
            >
              <span className="ptag-no">{t.deck}</span>
              {decodeEntities(t.text)}
              <IconArrowRight size={11} className="ptag-arrow" />
            </button>
          );
        })}
        <span className="pq-ask-ai" data-ask-ai-practice={JSON.stringify({
          id: quiz.id,
          label,
          question: quiz.question,
          options: quiz.options,
          diagram: essayOptions?.diagram,
        })} />
      </div>
      {notesCourse === 'prob' && <ProbabilityQuestionNotes questionId={quiz.id} />}
    </div>
  );
}
