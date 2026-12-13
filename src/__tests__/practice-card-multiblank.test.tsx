import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PracticeCard from '../components/practice/PracticeCard';
import { osPapers } from '../content/os';

const paper = osPapers.find((item) => item.id === 'b-2022')!;
const multiBlankQuestion = paper.questions.find((item) => item.id === 'p2-f14')!;
const singleBlankQuestion = paper.questions.find((item) => item.id === 'p2-f13')!;

afterEach(() => cleanup());

describe('PracticeCard 多空填空', () => {
  it('同一道题展示多个输入框，并按对应空位判分', () => {
    const onResult = vi.fn();
    render(
      <MemoryRouter>
        <PracticeCard quiz={multiBlankQuestion} label="填空 14" onResult={onResult} />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('第 1 空答案'), { target: { value: '块号' } });
    fireEvent.change(screen.getByLabelText('第 2 空答案'), { target: { value: '空闲块数' } });
    fireEvent.click(screen.getByRole('button', { name: '检查' }));

    expect(onResult).toHaveBeenCalledWith('p2-f14', 'right');
    expect(screen.getByText(/第 1 空：块号 \/ 磁盘块号；第 2 空：空闲块数 \/ 空闲盘块数/)).toBeTruthy();
  });

  it('不同空位的答案不能互换', () => {
    const onResult = vi.fn();
    render(
      <MemoryRouter>
        <PracticeCard quiz={multiBlankQuestion} label="填空 14" onResult={onResult} />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('第 1 空答案'), { target: { value: '空闲块数' } });
    fireEvent.change(screen.getByLabelText('第 2 空答案'), { target: { value: '块号' } });
    fireEvent.click(screen.getByRole('button', { name: '检查' }));

    expect(onResult).toHaveBeenCalledWith('p2-f14', 'wrong');
  });

  it('单空题仍然只显示原来的一个输入框', () => {
    render(
      <MemoryRouter>
        <PracticeCard quiz={singleBlankQuestion} label="填空 13" onResult={() => undefined} />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('填空答案')).toBeTruthy();
    expect(screen.queryByLabelText('第 1 空答案')).toBeNull();
  });
});
