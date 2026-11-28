/**
 * 填空题键盘行为：输入框里按回车等同点「检查」，且不会顺带给下一题。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import QuestionCard from '../pages/quiz/QuestionCard';
import type { QuizQuestion } from '../content/quizbank/types';

const fillQ: QuizQuestion = {
  id: 'q-fill',
  chapter: '第一章',
  kind: 'fill',
  question: '（）是中国特色社会主义最本质的特征。',
  options: [],
  answer: '党的领导;中国共产党领导',
  explanation: '',
};

const fav = { on: false, onToggle: () => {} };

afterEach(() => cleanup());

describe('填空输入框回车', () => {
  it('回车等同点「检查」：任一写法判对，且不触发下一题', () => {
    const onGrade = vi.fn();
    const onNext = vi.fn();
    render(<QuestionCard q={fillQ} onGrade={onGrade} onNext={onNext} fav={fav} />);

    const input = screen.getByLabelText('填空答案');
    fireEvent.change(input, { target: { value: '中国共产党领导' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onGrade).toHaveBeenCalledTimes(1);
    expect(onGrade.mock.calls[0][0]).toBe(true);
    expect(onNext).not.toHaveBeenCalled();
  });

  it('判分后（输入框已移除）再按回车才翻到下一题', async () => {
    const onGrade = vi.fn();
    const onNext = vi.fn();
    render(<QuestionCard q={fillQ} onGrade={onGrade} onNext={onNext} fav={fav} />);

    const input = screen.getByLabelText('填空答案');
    fireEvent.change(input, { target: { value: '党的领导' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onNext).not.toHaveBeenCalled();

    // 等判分后的「下一题」按钮与全局回车监听挂上
    await waitFor(() => expect(screen.getByRole('button', { name: '下一题' })).toBeTruthy());
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
