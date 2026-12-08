import { useEffect, useRef, useState } from 'react';
import { quizKindLabel, JUDGE_OPTIONS, optionsOf, isTextKind } from '../../content/quizbank/consts';
import type { QuizQuestion } from '../../content/quizbank/types';
import { decodeEntities } from '../../lib/text';
import { fillHintOf, gradeFill, isBlankCorrect, parseFillAnswer } from '../../lib/quizFill';
import { IconCheck, IconReset, IconStar, IconX } from '../../components/icons';
import { GlassButton } from '../../components/liquid-glass';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/**
 * 题干里的作答空位：「（）」「( )」「____」「[填空N]」统一显示成下划线，
 * 占位与输入框、速览卡一致，避免「（）」在正文里看着像多余的括号。
 */
export const BLANK_MARK = '_____';
export const blankMarkOf = (text: string): string =>
  text.replace(/\[\s*填空\s*\d+\s*\]|[（(]\s*[)）]|_{3,}/g, BLANK_MARK);

/** 填空答案的可接受写法（兼容旧调用：取第一个空的全部写法） */
export const fillVariantsOf = (answer: unknown): string[] => parseFillAnswer(answer)[0] ?? [];

/** 答案全文（速览 / 作答反馈里除字母外再给原文） */
export const answerFullTextOf = (q: QuizQuestion): string => {
  if (q.kind === 'fill') return fillVariantsOf(q.answer).join(' / ');
  if (q.kind === 'essay') return String(q.answer);
  if (q.kind === 'judge') return JUDGE_OPTIONS[(q.answer as number[])[0]] ?? '';
  return (q.answer as number[])
    .map((i) => `${LETTERS[i]}. ${decodeEntities(q.options[i] ?? '')}`)
    .join('；');
};

/** 判分展示文本（字母 / 正确错误 / 填空原文；反馈行再补全文） */
export const answerTextOf = (q: QuizQuestion): string => {
  if (isTextKind(q.kind)) return String(q.answer);
  if (q.kind === 'judge') return JUDGE_OPTIONS[(q.answer as number[])[0]];
  return (q.answer as number[]).map((i) => LETTERS[i]).join('、');
};

interface Props {
  q: QuizQuestion;
  /** 判分上报：good = 答对；elapsedMs = 本题反应时长（间隔增幅修正）；「看答案」按没答上处理（回炉） */
  onGrade: (good: boolean, elapsedMs: number, meta?: { usedHint?: boolean }) => void;
/** 下一题动作：传入则判分后出现「下一题」按钮（会话模式）；不传显示「重做」（书页模式） */
  onNext?: () => void;
  /** 收藏星标 */
  fav?: { on: boolean; onToggle: () => void };
  /** 角标动作（错题本：移出错题本） */
  cornerAction?: { label: string; onClick: () => void };
  /** 已掌握标记（刷题/背题/错题/收藏共用；不传则不显示标记按钮） */
  mastered?: { on: boolean; onToggle: () => void };
  /** 连对进度：n = 当前连续答对数（答错归零）；target = 学会所需次数（背题模式才给） */
  streak?: { n: number; target?: number };
  /** 作答次数徽标（如「已刷 3 次」） */
  attempts?: number;
  /** 背题模式：挂载即展示答案，并隐藏「提示 / 显示答案」等作答辅助 */
  revealAnswer?: boolean;
  /** 题号（原题号，展示在题型标签前） */
  number?: number;
}

/**
 * 题库题卡：作答即判分（无人工自评，简答题除外），七门课共用。
 * 单选/判断点选项立即判分；多选勾选后提交；填空按空输入比对（可逐字提示）；
 * 简答写完对照原文自评「记住了 / 没记住」；「直接看答案」视为没答上。
 * 判分结果经 onGrade 交给外层（调度账 + 错题本 + 作答统计）。
 */
export default function QuestionCard({
  q,
  onGrade,
  onNext,
  fav,
  cornerAction,
  mastered,
  streak,
  attempts,
  revealAnswer = false,
  number,
}: Props) {
  const options = optionsOf(q);
  const answerIdx = q.kind === 'fill' || q.kind === 'essay' ? [] : (q.answer as number[]);
  const blanks = q.kind === 'fill' ? parseFillAnswer(q.answer, q.question) : [];
  const [picked, setPicked] = useState<string[]>([]);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<'right' | 'wrong' | null>(null);
  const [revealed, setRevealed] = useState(revealAnswer);
  const [fillInputs, setFillInputs] = useState<string[]>(() => blanks.map(() => ''));
  const [essayText, setEssayText] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [fillWrong, setFillWrong] = useState(false);
  const [perBlank, setPerBlank] = useState<boolean[] | null>(null);
  const gradedRef = useRef(false);
  // 反应时长修正的起点：卡片挂载（重做后重新计）
  const shownAt = useRef(typeof performance !== 'undefined' ? performance.now() : Date.now());
  const fillInputsRef = useRef<HTMLInputElement[]>([]);

  const locked = submitted !== null || revealed;
  const hint = q.kind === 'fill' ? fillHintOf(blanks, hintCount) : null;

  const judge = (good: boolean, usedHintNow = false) => {
    if (gradedRef.current) return;
    gradedRef.current = true;
    setSubmitted(good ? 'right' : 'wrong');
    onGrade(good, performance.now() - shownAt.current, { usedHint: usedHintNow });
  };

  /** 简答自评：首次自评上报一次，之后只改展示（不重复计） */
  const selfJudge = (good: boolean) => {
    if (!gradedRef.current) {
      gradedRef.current = true;
      setSubmitted(good ? 'right' : 'wrong');
      onGrade(good, performance.now() - shownAt.current, {});
      return;
    }
    setSubmitted(good ? 'right' : 'wrong');
  };

  const pick = (letter: string) => {
    if (locked) return;
    if (q.kind === 'multiple') {
      setPicked((p) => (p.includes(letter) ? p.filter((l) => l !== letter) : [...p, letter]));
      return;
    }
    const idx = LETTERS.indexOf(letter);
    const ok = answerIdx.includes(idx);
    setPicked([letter]);
    if (!ok) setWrongPicks([letter]);
    judge(ok);
  };

  const submitMulti = () => {
    if (locked || picked.length === 0) return;
    const ok = picked.length === answerIdx.length && answerIdx.every((i) => picked.includes(LETTERS[i]));
    if (!ok) setWrongPicks(picked.filter((l) => !answerIdx.includes(LETTERS.indexOf(l))));
    judge(ok);
  };

  const checkFill = () => {
    if (locked || fillInputs.every((v) => !v.trim())) return;
    const res = gradeFill(fillInputs, blanks);
    setPerBlank(res.perBlank);
    if (!res.isCorrect) setFillWrong(true);
    judge(res.isCorrect, usedHint);
  };

  const reveal = () => {
    if (locked) return;
    setRevealed(true);
    judge(false, usedHint);
  };

  const reset = () => {
    setPicked([]);
    setWrongPicks([]);
    setSubmitted(null);
    setRevealed(revealAnswer);
    setFillInputs(blanks.map(() => ''));
    setEssayText('');
    setHintCount(0);
    setUsedHint(false);
    setFillWrong(false);
    setPerBlank(null);
    gradedRef.current = false;
    shownAt.current = performance.now();
  };

  const showHint = () => {
    if (locked) return;
    setHintCount((n) => n + 1);
    setUsedHint(true);
  };

  const optionState = (i: number): string => {
    const letter = LETTERS[i];
    const correct = answerIdx.includes(i);
    if (submitted === 'right' && correct) return 'correct';
    if (wrongPicks.includes(letter)) return 'wrong';
    if (submitted === 'wrong' && correct) return 'correct';
    if (locked && correct) return 'correct';
    if (locked && !correct && !picked.includes(letter)) return 'dim';
    if (revealed && correct) return 'correct';
    if (revealed && !correct) return 'dim';
    // 多选未提交前标出已勾选的项（单判题点选即判分，走不到这里）
    if (picked.includes(letter)) return 'selected';
    return '';
  };

  /* —— 键盘快捷键（对齐 Qbank）——
   * 单选/判断：1–8 / A–H 选并立即判分；多选：选项键切换、Enter 提交；
   * 空格 / F：未作答时直接看答案（计为没答上）；作答后空格 / Enter 进入下一题；
   * 填空：Enter 逐空跳 / 末空提交（输入框内处理，不算全局键）。 */
  useEffect(() => {
    const isEditable = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || isEditable(e.target)) return;
      const key = e.key;
      if (locked) {
        if ((key === 'Enter' || key === ' ') && onNext) {
          e.preventDefault();
          onNext();
        }
        return;
      }
      const lower = key.toLowerCase();
      if (q.kind === 'single' || q.kind === 'judge' || q.kind === 'multiple') {
        const idx = /^[1-8]$/.test(key) ? Number(key) - 1 : /^[a-h]$/.test(lower) ? lower.charCodeAt(0) - 97 : -1;
        if (idx >= 0 && idx < options.length) {
          e.preventDefault();
          pick(LETTERS[idx]);
          return;
        }
      }
      if (q.kind === 'multiple' && key === 'Enter') {
        e.preventDefault();
        submitMulti();
        return;
      }
      if ((key === ' ' || lower === 'f') && q.kind !== 'essay') {
        e.preventDefault();
        reveal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const cls = submitted === 'right' ? ' answered-right' : submitted === 'wrong' ? ' answered-wrong' : '';
  const hasCorner = Boolean(fav || cornerAction || mastered);

  return (
    <div className={`quiz mq-qcard${cls}${hasCorner ? ' pq-has-corner' : ''}${q.kind === 'essay' ? ' qc-essay' : ''}`}>
      {hasCorner && (
        <div className="pq-corner">
          {cornerAction && (
            <button type="button" className="pq-corner-btn" onClick={cornerAction.onClick}>
              {cornerAction.label}
            </button>
          )}
          {mastered && (
            <button
              type="button"
              className={`qc-master${mastered.on ? ' on' : ''}`}
              aria-pressed={mastered.on}
              title={mastered.on ? '取消已掌握' : '标记为已掌握（连续答对达标会自动标记）'}
              onClick={mastered.onToggle}
            >
              <IconCheck size={13} />
              {mastered.on ? '已掌握' : '掌握'}
            </button>
          )}
          {fav && (
            <button
              type="button"
              className={`pq-fav${fav.on ? ' on' : ''}`}
              aria-pressed={fav.on}
              aria-label={fav.on ? '取消收藏' : '收藏本题'}
              title={fav.on ? '取消收藏' : '收藏本题'}
              onClick={fav.onToggle}
            >
              <IconStar size={15} />
            </button>
          )}
        </div>
      )}

      <p className="quiz-q quiz-q-row">
        {number !== undefined && <span className="qc-num">{number}.</span>}
        <span className="pq-kind" data-kind={q.kind}>{quizKindLabel(q.kind)}</span>
        <span>{blankMarkOf(decodeEntities(q.question))}</span>
      </p>
      <div className="mq-chips">
        {q.chapter && <span className="mq-chip">{q.chapter}</span>}
        {attempts !== undefined && attempts > 0 && <span className="mq-chip">已刷 {attempts} 次</span>}
        {streak && (
          <span
            className="mq-chip mq-chip-streak"
            title={`连续答对 ${streak.n} 次${streak.target ? `（连对 ${streak.target} 次学会）` : ''}`}
          >
            连对 {streak.n}{streak.target ? ` / ${streak.target}` : ''}
          </span>
        )}
      </div>

      {q.kind !== 'fill' && q.kind !== 'essay' && (
        <ul className="quiz-opt">
          {options.map((o, i) => {
            const letter = LETTERS[i];
            const st = optionState(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`opt-btn${st ? ' ' + st : ''}`}
                  disabled={locked}
                  onClick={() => pick(letter)}
                >
                  <span className="opt-key">{letter}</span>
                  <span>{decodeEntities(o)}</span>
                  {st === 'correct' && <IconCheck size={16} className="opt-mark" style={{ marginLeft: 'auto', color: 'var(--ok)' }} />}
                  {st === 'wrong' && <IconX size={16} className="opt-mark" style={{ marginLeft: 'auto', color: 'var(--hot)' }} />}
                  {st === 'selected' && !locked && <IconCheck size={15} className="opt-mark" style={{ marginLeft: 'auto', color: 'var(--ink-3)' }} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {q.kind === 'multiple' && !locked && !revealAnswer && (
        <div className="quiz-actions">
          <GlassButton material="tinted" size="sm" type="button" disabled={picked.length === 0} onClick={submitMulti}>
            提交答案（{picked.length} 项）
          </GlassButton>
          <GlassButton size="sm" type="button" onClick={reveal}>直接看答案</GlassButton>
        </div>
      )}

      {q.kind === 'fill' && !locked && (
        <div className="qc-fill">
          <div className="quiz-fill qc-fill-row">
            {blanks.map((_, i) => (
              <label key={i} className={`qc-blank${perBlank ? (perBlank[i] ? ' ok' : ' bad') : ''}`}>
                {blanks.length > 1 && <span className="qc-blank-n">第 {i + 1} 空</span>}
                <input
                  ref={(el) => {
                    if (el) fillInputsRef.current[i] = el;
                  }}
                  value={fillInputs[i] ?? ''}
                  placeholder={hint && hint.hints[i] ? `${hint.hints[i]}…` : '输入答案…'}
                  onChange={(e) => {
                    const next = fillInputs.slice();
                    next[i] = e.target.value;
                    setFillInputs(next);
                  }}
                  onKeyDown={(e) => {
                    // 输入法候选确认的回车不算提交；末空回车提交，中间回车跳到下一空
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    if (i < blanks.length - 1) fillInputsRef.current[i + 1]?.focus();
                    else checkFill();
                  }}
                  aria-label={blanks.length > 1 ? `第 ${i + 1} 空` : '填空答案'}
                />
              </label>
            ))}
          </div>
          <div className="quiz-actions">
            <GlassButton material="tinted" size="sm" type="button" onClick={checkFill}>检查</GlassButton>
            {hint && hint.hasMore && (
              <GlassButton size="sm" type="button" onClick={showHint}>
                提示{hint.revealedCount > 0 ? `（${hint.revealedCount}/${hint.totalChars}）` : ''}
              </GlassButton>
            )}
            <GlassButton size="sm" type="button" onClick={reveal}>显示答案</GlassButton>
          </div>
        </div>
      )}

      {q.kind === 'essay' && !locked && (
        <div className="qc-fill">
          <textarea
            className="qc-essay"
            value={essayText}
            placeholder="写下要点，再对照参考答案…"
            onChange={(e) => setEssayText(e.target.value)}
            aria-label="简答作答"
            rows={3}
          />
          <div className="quiz-actions">
            <GlassButton material="tinted" size="sm" type="button" disabled={!essayText.trim()} onClick={() => selfJudge(true)}>
              我记住了
            </GlassButton>
            <GlassButton size="sm" type="button" onClick={reveal}>对照答案</GlassButton>
          </div>
        </div>
      )}

      {locked && (
        <p className="quiz-a">
          <b>答案：{answerTextOf(q)}</b>
          {q.kind !== 'fill' && q.kind !== 'essay' && <span className="qc-answer-text">{answerFullTextOf(q)}</span>}
          {q.explanation && <span>{decodeEntities(q.explanation)}</span>}
        </p>
      )}

      {q.kind === 'essay' && locked && submitted === null && (
        <p className="quiz-note">对照参考答案自评：记住选「记住了」，没记住按「下一题」跳过（计为没答上）。</p>
      )}

      {q.kind === 'fill' && fillWrong && submitted === 'wrong' && (
        <p className="quiz-note">不完全一致——术语要写全，可对照上方答案核对。</p>
      )}

      {locked && onNext && (
        <div className="quiz-actions">
          <GlassButton material="tinted" size="sm" type="button" onClick={onNext}>{revealAnswer && q.kind !== 'essay' ? '记住了，下一题' : '下一题'}</GlassButton>
        </div>
      )}
      {locked && !onNext && (
        <div className="quiz-actions">
          <GlassButton size="sm" type="button" onClick={reset}>
            <IconReset size={14} /> 重做
          </GlassButton>
        </div>
      )}
    </div>
  );
}

/** 简答题 / 多选题判分辅助（测试用） */
export { isBlankCorrect };
