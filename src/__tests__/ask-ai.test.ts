import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createAskAiController } from '../lib/askAi';

/** 按钮由 React 岛渲染：scan / destroy 之后让 React 落地 */
async function settle() {
  await act(async () => {});
}

/** 所有会被 React 感知的动作都走 act：挂载、连着扫、卸载 */
const scanning = (controller: { scan: () => void }) => act(async () => controller.scan());
const destroying = (controller: { destroy: () => void }) => act(async () => controller.destroy());

const primaryLinks = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLAnchorElement>('a.ask-ai-primary-glass')];

const HTML = `
  <div class="page" data-deck="deck1">
    <h1>示例章</h1>
    <section>
      <h2 id="s1"><span class="h2-no">1.</span><span class="h2-title">基本概念 ★</span></h2>
      <h3 id="s1-a">小节一</h3>
      <h4 id="s1-a-1">细节</h4>
    </section>
    <section>
      <h2 id="s2">第二节</h2>
      <p>正文</p>
    </section>
  </div>
`;

describe('章节页的问问 AI 挂载', () => {
  beforeEach(() => {
    document.body.innerHTML = HTML;
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('给每个 h2/h3/h4 挂一个按钮，提示词包含课程与标题', async () => {
    const controller = createAskAiController('测试课程');
    await scanning(controller);
    await settle();

    const headings = [...document.querySelectorAll('h2, h3, h4')];
    expect(headings).toHaveLength(4);
    expect(document.querySelectorAll('.ask-ai')).toHaveLength(4);
    for (const heading of headings) {
      expect(heading.classList.contains('ask-ai-heading')).toBe(true);
      expect(heading.querySelector('.ask-ai')).not.toBeNull();
    }

    const first = primaryLinks(headings[0])[0];
    expect(first.href.startsWith('https://chatgpt.com/')).toBe(true);
    const prompt = new URL(first.href).searchParams.get('q') ?? '';
    expect(prompt).toContain('请通俗地讲解测试课程');
    expect(prompt).toContain('基本概念');
    expect(prompt).not.toContain('★');

    // 再扫一次不应重复挂载
    await scanning(controller);
    await settle();
    expect(document.querySelectorAll('.ask-ai')).toHaveLength(4);

    await destroying(controller);
    expect(document.querySelectorAll('.ask-ai')).toHaveLength(0);
    for (const heading of headings) expect(heading.classList.contains('ask-ai-heading')).toBe(false);
  });

  it('没有章节页时不挂载（首页 / 练习页不受影响）', async () => {
    document.body.innerHTML = '<div class="page"><h1>课程首页</h1><h2>概况</h2></div>';
    const controller = createAskAiController('测试课程');
    controller.scan();
    expect(document.querySelectorAll('.ask-ai')).toHaveLength(0);
    await destroying(controller);
  });

  it('切换复习模式替换 section 后，旧按钮被清理、新标题重新挂载', async () => {
    const controller = createAskAiController('测试课程');
    await scanning(controller);
    await settle();
    expect(document.querySelectorAll('.ask-ai')).toHaveLength(4);

    // 模拟同一 .page 内整段 section 被替换（计网 main/supplement/extra 切换）
    const page = document.querySelector('.page')!;
    page.querySelectorAll('section').forEach((section) => section.remove());
    page.insertAdjacentHTML(
      'beforeend',
      '<section><h2 id="n1">新模式标题</h2></section>',
    );
    await scanning(controller);
    await settle();

    expect(document.querySelectorAll('.ask-ai')).toHaveLength(1);
    expect(document.querySelector('#n1 .ask-ai')).not.toBeNull();
    await destroying(controller);
  });
});

describe('在线练习题卡的问问 AI', () => {
  afterEach(() => { document.body.innerHTML = ''; localStorage.clear(); });

  const target = (id: string, question: string) => {
    const card = document.createElement('div');
    card.className = 'practice-q';
    card.innerHTML = '<p class="quiz-a">不应发送的参考答案</p><input value="不应发送的个人作答"><span class="pq-ask-ai"></span>';
    const slot = card.querySelector<HTMLElement>('.pq-ask-ai')!;
    slot.dataset.askAiPractice = JSON.stringify({ id, label: '单选 1', question, options: ['甲', '乙'] });
    return card;
  };

  it('每道题独立提问，复用平台偏好且不发送用户答案', async () => {
    document.body.innerHTML = '<div class="page practice-page"><h1>期末试卷</h1></div>';
    const page = document.querySelector('.page')!;
    page.append(target('q1', '<p>题目甲</p>'), target('q2', '题目乙'));
    const controller = createAskAiController('测试课程');
    try {
      await scanning(controller);
      await scanning(controller);
      await settle();
      expect(page.querySelectorAll('.ask-ai')).toHaveLength(2);
      const links = primaryLinks(page);
      const prompts = links.map(link => new URL(link.href).searchParams.get('q')!);
      expect(prompts[0]).toContain('测试课程 / 期末试卷 / 单选 1');
      expect(prompts[0]).toContain('题目甲');
      expect(prompts[0]).toContain('A. 甲');
      expect(prompts[0]).toContain('B. 乙');
      expect(prompts[1]).toContain('题目乙');
      expect(prompts[0]).not.toContain('题目乙');
      expect(prompts[0]).not.toContain('不应发送');
      expect(page.querySelectorAll('.ask-ai-option')).toHaveLength(0);
      await act(async () => page.querySelector<HTMLButtonElement>('.ask-ai-toggle-glass')!.click());
      expect(page.querySelectorAll('.ask-ai-option')).toHaveLength(10);
      const kimi = page.querySelector<HTMLAnchorElement>('[data-provider="kimi"]')!;
      kimi.addEventListener('click', event => event.preventDefault());
      await act(async () => kimi.click());
      expect(localStorage.getItem('hfut-ask-ai-provider')).toBe('kimi');
      expect(links.every(link => link.href.startsWith('https://www.kimi.com/'))).toBe(true);
    } finally { await destroying(controller); }
    expect(page.querySelectorAll('.ask-ai')).toHaveLength(0);
  });

  it('筛选、移除及复用题卡后不会重复挂载或保留旧题', async () => {
    document.body.innerHTML = '<div class="page practice-page"><h1>在线练习</h1></div>';
    const page = document.querySelector('.page')!;
    const card = target('old', '旧题干');
    page.append(card);
    const controller = createAskAiController('课程');
    try {
      await scanning(controller);
      await settle();
      card.remove();
      page.append(target('next', '新题干'));
      await scanning(controller);
      await settle();
      expect(page.querySelectorAll('.ask-ai')).toHaveLength(1);
      const slot = page.querySelector<HTMLElement>('.pq-ask-ai')!;
      slot.dataset.askAiPractice = JSON.stringify({ id: 'other', label: '简答 2', question: '复用后的题干' });
      await scanning(controller);
      await settle();
      const link = primaryLinks(page)[0];
      const prompt = new URL(link.href).searchParams.get('q')!;
      expect(prompt).toContain('复用后的题干');
      expect(prompt).not.toContain('旧题干');
      expect(prompt).not.toContain('新题干');
      expect(page.querySelectorAll('.ask-ai')).toHaveLength(1);
    } finally { await destroying(controller); }
  });

  it('超长题面自动回退为复制并打开，不截断题目', async () => {
    document.body.innerHTML = '<div class="page practice-page"><h1>在线练习</h1></div>';
    const page = document.querySelector('.page')!;
    page.append(target('long', '长题干'.repeat(2000)));
    const controller = createAskAiController('课程');
    try {
      await scanning(controller);
      await settle();
      const link = primaryLinks(page)[0];
      expect(link.href).toBe('https://chatgpt.com/');
      expect(link.title).toContain('复制问题');
    } finally { await destroying(controller); }
  });
});
