/**
 * 刷题会话与题卡（Qbank 功能对齐后的界面行为）：
 * 1) 单选快捷键 1 / A 作答即判分，空格再按 = 下一题；
 * 2) 多选用字母切换选项、Enter 提交；
 * 3) 背题模式挂载即出答案；
 * 4) 填空逐空输入，末空回车提交判分。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import QuestionCard from '../pages/quiz/QuestionCard';
import type { QuizQuestion } from '../content/quizbank/types';

const single: QuizQuestion = {
  id: 's1',
  chapter: '第一章',
  kind: 'single',
  question: '题干（）',
  options: ['甲', '乙', '丙'],
  answer: [1],
  explanation: '',
};
const multi: QuizQuestion = {
  id: 'm1',
  chapter: '第一章',
  kind: 'multiple',
  question: '多选题干',
  options: ['甲', '乙', '丙', '丁'],
  answer: [0, 2],
  explanation: '',
};
const fill: QuizQuestion = {
  id: 'f1',
  chapter: '第二章',
  kind: 'fill',
  question: '（）是最高政治领导力量',
  options: [],
  answer: '中国共产党;党的领导',
  explanation: '',
};

afterEach(() => cleanup());

describe('题卡快捷键', () => {
  it('单选：按 A 立即判分；作答后空格进入下一题', () => {
    const onGrade = vi.fn();
    const onNext = vi.fn();
    render(<QuestionCard q={single} onGrade={onGrade} onNext={onNext} fav={{ on: false, onToggle: () => {} }} />);
    fireEvent.keyDown(window, { key: 'a' });
    expect(onGrade).toHaveBeenCalledTimes(1);
    expect(onGrade.mock.calls[0][0]).toBe(false);
    fireEvent.keyDown(window, { key: ' ' });
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('单选：按 2（第二项）判对', () => {
    const onGrade = vi.fn();
    render(<QuestionCard q={single} onGrade={onGrade} onNext={() => {}} fav={{ on: false, onToggle: () => {} }} />);
    fireEvent.keyDown(window, { key: '2' });
    expect(onGrade.mock.calls[0][0]).toBe(true);
  });

  it('多选：字母切换选项，Enter 提交', () => {
    const onGrade = vi.fn();
    render(<QuestionCard q={multi} onGrade={onGrade} onNext={() => {}} fav={{ on: false, onToggle: () => {} }} />);
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'c' });
    expect(onGrade).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onGrade).toHaveBeenCalledTimes(1);
    expect(onGrade.mock.calls[0][0]).toBe(true);
  });

  it('未作答按空格 = 看答案（计为没答上）', () => {
    const onGrade = vi.fn();
    render(<QuestionCard q={single} onGrade={onGrade} onNext={() => {}} fav={{ on: false, onToggle: () => {} }} />);
    fireEvent.keyDown(window, { key: ' ' });
    expect(onGrade).toHaveBeenCalledTimes(1);
    expect(onGrade.mock.calls[0][0]).toBe(false);
    expect(screen.getByText(/答案：/)).toBeTruthy();
  });
});

describe('背题模式', () => {
  it('挂载即展示答案与「记住了，下一题」', () => {
    render(<QuestionCard q={single} onGrade={() => {}} onNext={() => {}} revealAnswer fav={{ on: false, onToggle: () => {} }} />);
    expect(screen.getByText(/答案：B/)).toBeTruthy();
    expect(screen.getByText('记住了，下一题')).toBeTruthy();
    expect(screen.queryByText('直接看答案')).toBeNull();
  });
});

describe('填空逐空作答', () => {
  it('末空回车提交，任一写法判对', () => {
    const onGrade = vi.fn();
    render(<QuestionCard q={fill} onGrade={onGrade} onNext={() => {}} fav={{ on: false, onToggle: () => {} }} />);
    const input = screen.getByLabelText('填空答案');
    fireEvent.change(input, { target: { value: '党的领导' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onGrade).toHaveBeenCalledTimes(1);
    expect(onGrade.mock.calls[0][0]).toBe(true);
    expect(onGrade.mock.calls[0][2]).toMatchObject({ usedHint: false });
  });

  it('逐字提示后答对会标记 usedHint', () => {
    const onGrade = vi.fn();
    render(<QuestionCard q={fill} onGrade={onGrade} onNext={() => {}} fav={{ on: false, onToggle: () => {} }} />);
    fireEvent.click(screen.getByRole('button', { name: /提示/ }));
    const input = screen.getByLabelText('填空答案') as HTMLInputElement;
    expect(input.placeholder.startsWith('中')).toBe(true);
    fireEvent.change(input, { target: { value: '中国共产党' } });
    fireEvent.click(screen.getByRole('button', { name: '检查' }));
    expect(onGrade.mock.calls[0][0]).toBe(true);
    expect(onGrade.mock.calls[0][2]).toMatchObject({ usedHint: true });
  });
});
