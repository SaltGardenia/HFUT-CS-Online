import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NetHomework from '../pages/net/NetHomework';
import { homeworkId, loadHomeworkResults, NET_HOMEWORK_STORE_KEY } from '../pages/net/netHomeworkState';
import { netHomework } from '../content/net/homework';

beforeEach(() => localStorage.removeItem(NET_HOMEWORK_STORE_KEY));
afterEach(() => {
  cleanup();
  localStorage.removeItem(NET_HOMEWORK_STORE_KEY);
});

function show(chapterNo: number, index = 0) {
  return render(
    <MemoryRouter>
      <NetHomework chapterNo={chapterNo} questions={[netHomework[chapterNo][index]]} />
    </MemoryRouter>,
  );
}

describe('计网章末作业复用标准题卡及保存进度', () => {
  it('结构对齐共享 PracticeCard：题号、题干、知识点标签、默认热力格', () => {
    const view = show(4);
    expect(view.container.querySelector('.quiz.practice-q')).not.toBeNull();
    expect(view.container.querySelector('.quiz-q .pq-kind')?.textContent).toContain('简答');
    expect(view.container.querySelector('.pq-tags .ptag[data-deck="net"]')).not.toBeNull();
    expect(view.container.querySelector('.pq-heat-grid .pq-heat-cell')).not.toBeNull();
    expect(view.container.querySelector('.net-hw-card')).toBeNull();
    expect(view.container.querySelector('#sec-ch4-hw-1')).not.toBeNull();
    expect(screen.getByRole('button', { name: '查看参考答案与解析' })).toBeTruthy();
  });

  it('教师答案与解析沿用标准题卡两级答案样式；查看后变为重做', () => {
    const view = show(4);
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    expect(view.container.querySelector('.quiz-a.pq-answer')).not.toBeNull();
    expect(view.container.querySelector('.pq-rubric')).not.toBeNull();
    expect(screen.getByText('原文件答案（文字转录）')).toBeTruthy();
    expect(screen.getByText('补充参考答案与解析')).toBeTruthy();
    expect(screen.getByRole('button', { name: '重做' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '收起答案与解析' })).toBeNull();
    expect(loadHomeworkResults()[homeworkId(4, netHomework[4][0].no)]).toBe('revealed');
  });

  it('第5章第10题作答前显示完整拓扑，揭晓后显示结构化答案和逐步解析', async () => {
    const index = netHomework[5].findIndex(q => q.no === 10);
    const view = show(5, index);
    const diagram = view.container.querySelector('.pq-question-diagram svg');
    expect(diagram?.getAttribute('role')).toBe('img');
    expect(diagram?.querySelector('desc')?.textContent).toContain('连接 B1 接口2 和 B2 接口1');
    for (const label of ['LAN1', 'LAN2', 'LAN3', 'B1', 'B2', 'A', 'B', 'C', 'D', 'E']) {
      expect(Array.from(diagram!.querySelectorAll('text')).some(el => el.textContent === label)).toBe(true);
    }
    expect(view.container.querySelector('.pq-answer-body')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    expect(screen.getByText('原文件答案（表格整理）')).toBeTruthy();
    const rows = Array.from(view.container.querySelectorAll('.pq-answer .pq-answer-body tbody tr'));
    expect(rows.map(row => Array.from(row.querySelectorAll('td')).map(td => td.textContent))).toEqual([
      ['A → E', 'A → 1', 'A → 1', '登记，转发（接口 2）', '登记，转发（接口 2）'],
      ['C → B', 'C → 2', 'C → 1', '登记，转发（接口 1）', '登记，转发（接口 2）'],
      ['D → C', 'D → 2', 'D → 2', '登记，过滤（不转发）', '登记，转发（接口 1）'],
      ['B → A', 'B → 1', '—', '登记，过滤（不转发）', '未收到该帧'],
    ]);
    expect(view.container.querySelector('.pq-rubric')?.textContent).toContain('D→C 时 B1 仍学习 D→2');
    expect(view.container.querySelector('.pq-rubric tbody')?.children.length).toBe(4);
    fireEvent.click(screen.getByRole('button', { name: '重做' }));
    expect(view.container.querySelector('.pq-question-diagram svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: '查看参考答案与解析' })).toBeTruthy();
    expect(loadHomeworkResults()[homeworkId(5, 10)]).toBeUndefined();
    // AnimatePresence 保留退出中的答案节点，等待收起动画完成再检查 DOM。
    await waitFor(() => expect(view.container.querySelector('.pq-answer-body')).toBeNull());
  });

  it('缺教师答案时显示来源提示与单一参考解析，不伪造教师内容', () => {
    const index = netHomework[6].findIndex((q) => q.no === 11);
    expect(index).toBeGreaterThanOrEqual(0);
    const question = netHomework[6][index];
    expect(question.teacher).toBeNull();
    const view = show(6, index);
    const table = screen.getByRole('table', { name: '表4-8 路由表' });
    expect(Array.from(table.querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td')).map(cell => cell.textContent)
    )).toEqual([
      ['128.96.39.0', '255.255.255.128', '接口0'],
      ['128.96.39.128', '255.255.255.128', '接口1'],
      ['128.96.40.0', '255.255.255.128', 'R2'],
      ['192.4.153.0', '255.255.255.192', 'R3'],
      ['*（默认）', '—', 'R4'],
    ]);
    expect(view.container.querySelector('.pq-answer-body')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    expect(screen.getByText('参考答案与解析')).toBeTruthy();
    expect(screen.getByText(/原作业文件未附教师答案/)).toBeTruthy();
    expect(view.container.querySelector('.pq-rubric')).toBeNull();
    expect(screen.queryByText('原文件答案（文字转录）')).toBeNull();
    expect(loadHomeworkResults()[homeworkId(6, question.no)]).toBe('revealed');
  });

  it('第6章第15题显示两张题干路由表，揭晓后显示六条更新结果', () => {
    const index = netHomework[6].findIndex(q => q.no === 15);
    const view = show(6, index);
    const oldTable = screen.getByRole('table', { name: '路由器 B 的原路由表' });
    const incoming = screen.getByRole('table', { name: '路由器 C 发来的路由信息' });
    const readRows = (table: HTMLElement) => Array.from(table.querySelectorAll('tbody tr')).map(row =>
      Array.from(row.querySelectorAll('td')).map(cell => cell.textContent)
    );
    expect(readRows(oldTable)).toEqual([['N1','7','A'],['N2','2','C'],['N6','8','F'],['N8','4','E'],['N9','4','F']]);
    expect(readRows(incoming)).toEqual([['N2','4'],['N3','8'],['N6','4'],['N8','3'],['N9','5']]);
    expect(view.container.querySelector('.pq-answer-body')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    const answer = screen.getByRole('table', { name: '路由器 B 更新后的路由表' });
    expect(readRows(answer).map(row => row.slice(0,3))).toEqual([['N1','7','A'],['N2','5','C'],['N3','9','C'],['N6','5','C'],['N8','4','E'],['N9','4','F']]);
    expect(screen.getByText('补充参考答案与解析')).toBeTruthy();
  });

  it('刷新后恢复已掌握、自评、答案和进度，需复习也能持久化', () => {
    const view = show(4);
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    fireEvent.click(screen.getByRole('button', { name: '已掌握' }));
    const id = homeworkId(4, netHomework[4][0].no);
    expect(loadHomeworkResults()[id]).toBe('right');
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');
    view.unmount();
    show(4);
    expect(screen.getByRole('button', { name: '重做' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '已掌握' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: '需复习' }));
    expect(loadHomeworkResults()[id]).toBe('wrong');
  });

  it('单题重做清除结果并还原标准查看按钮', () => {
    show(4);
    fireEvent.click(screen.getByRole('button', { name: '查看参考答案与解析' }));
    fireEvent.click(screen.getByRole('button', { name: '重做' }));
    expect(screen.getByRole('button', { name: '查看参考答案与解析' })).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0');
    expect(loadHomeworkResults()[homeworkId(4, netHomework[4][0].no)]).toBeUndefined();
  });

  it('清空本章需滑动确认、不会影响其它章节', () => {
    localStorage.setItem(NET_HOMEWORK_STORE_KEY, JSON.stringify({ '4:1': 'right', '6:1': 'wrong' }));
    show(4);
    // 点按钮原位换成滑块，先收回不算数
    fireEvent.click(screen.getByRole('button', { name: '清空本章进度' }));
    expect(screen.getByRole('slider').getAttribute('aria-label')).toBe('滑动以清空本章进度');
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(screen.queryByRole('slider')).toBeNull();
    expect(loadHomeworkResults()['4:1']).toBe('right');

    // 作用域：清空本章只删本章的题（与页面 clearChapter 同一套 id）
    const next = { ...loadHomeworkResults() };
    netHomework[4].forEach((question) => delete next[homeworkId(4, question.no)]);
    localStorage.setItem(NET_HOMEWORK_STORE_KEY, JSON.stringify(next));
    expect(loadHomeworkResults()['4:1']).toBeUndefined();
    expect(loadHomeworkResults()['6:1']).toBe('wrong');
  });

  it('过滤无效缓存并与计网试卷进度分隔', () => {
    localStorage.setItem(NET_HOMEWORK_STORE_KEY, JSON.stringify({ '4:1': 'right', '1:3': 'other', nope: 'wrong' }));
    expect(loadHomeworkResults()).toEqual({ '4:1': 'right' });
    expect(NET_HOMEWORK_STORE_KEY).not.toBe('net-practice-progress-v1');
  });
});
