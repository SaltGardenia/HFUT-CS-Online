import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import AskAiButton, { type AskAiHandle, type AskAiView } from '../components/AskAiButton';
import { askAiReference, buildAskPrompt, buildPracticeAskPrompt, type PracticeAskQuestion } from './askAiPrompt';

type AskProvider = { id: string; name: string; home: string; param?: string };

const askProviders: AskProvider[] = [
  { id: 'chatgpt', name: 'ChatGPT', home: 'https://chatgpt.com/', param: 'q' },
  { id: 'kimi', name: 'Kimi', home: 'https://www.kimi.com/', param: 'prefill_prompt' },
  { id: 'deepseek', name: 'DeepSeek', home: 'https://chat.deepseek.com/' },
  { id: 'qwen', name: '通义千问', home: 'https://www.qianwen.com/' },
  { id: 'doubao', name: '豆包', home: 'https://www.doubao.com/chat/' },
  { id: 'yuanbao', name: '腾讯元宝', home: 'https://yuanbao.tencent.com/' },
  { id: 'claude', name: 'Claude', home: 'https://claude.ai/new', param: 'q' },
  { id: 'gemini', name: 'Gemini', home: 'https://gemini.google.com/app' },
  { id: 'grok', name: 'Grok', home: 'https://grok.com/', param: 'q' },
  { id: 'perplexity', name: 'Perplexity', home: 'https://www.perplexity.ai/search', param: 'q' },
];

const PROVIDER_KEY = 'hfut-ask-ai-provider';
/** 计网旧版单独使用过的键，保留用户选择。 */
const LEGACY_PROVIDER_KEY = 'hfut-net-ask-ai-provider';

const providerColors: Record<string, string> = {
  chatgpt: '#168575', kimi: '#5359df', deepseek: '#4d6bfe', qwen: '#7654ed',
  doubao: '#3378f5', yuanbao: '#158c79', claude: '#c56e4c', gemini: '#4977e9',
  grok: '#6b7280', perplexity: '#20808d',
};

/** 章节和练习页；首页、附件页不挂载。 */
const PAGE_SELECTOR = '.page[data-deck], .page[data-chapter], .page.practice-page';

/** 平台图标：首字母占位，favicon 加载成功后盖上去（失败就保留首字母）。菜单用，命令式构建。 */
function providerIcon(provider: AskProvider) {
  const icon = document.createElement('span');
  icon.className = 'ask-ai-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.style.setProperty('--provider-color', providerColors[provider.id] ?? '#64748b');
  icon.textContent = provider.name.slice(0, 1);
  const img = document.createElement('img');
  img.alt = '';
  img.width = 18;
  img.height = 18;
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  img.style.opacity = '0';
  img.addEventListener('load', () => { img.style.opacity = '1'; });
  img.addEventListener('error', () => { img.remove(); });
  img.src = new URL('/favicon.ico', provider.home).href;
  icon.appendChild(img);
  return icon;
}

/** 菜单里的小图标（勾选标记、复制），只用于命令式填充的菜单 */
function menuIcon(path: string, className = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ask-ai-glyph ' + className);
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', path);
  svg.appendChild(p);
  return svg;
}

function providerUrl(provider: AskProvider, prompt: string) {
  const url = new URL(provider.home);
  if (provider.param) url.searchParams.set(provider.param, prompt);
  const href = url.toString();
  // 长题（例如代码、数学推导）可能超出平台或浏览器的 URL 长度限制。
  return href.length <= 6000 ? href : provider.home;
}

function canPrefill(provider: AskProvider, prompt: string) {
  return Boolean(provider.param && providerUrl(provider, prompt) !== provider.home);
}

interface HeadingEntry {
  heading: HTMLElement;
  anchor: string;
  level: number;
  title: string;
  sectionTitle: string;
  parentTitle: string;
  practice?: PracticeAskQuestion;
}

interface Control {
  heading: HTMLElement;
  wrap: HTMLElement;
  refresh: () => void;
  close: () => void;
  practiceData?: string;
  /** 卸载 React 岛（菜单由本文件命令式填充，不属于岛） */
  dispose: () => void;
}

export interface AskAiController {
  scan: () => void;
  destroy: () => void;
}

/** 标题文本：h2 的编号与标题是分开的 span，需要补回空格；已插入的按钮不参与文本。 */
function headingText(heading: HTMLElement): string {
  const no = heading.querySelector(':scope > .h2-no')?.textContent?.trim() ?? '';
  const titleEl = heading.querySelector(':scope > .h2-title');
  if (titleEl) return `${no ? no + ' ' : ''}${(titleEl.textContent ?? '').trim()}`.trim();
  const clone = heading.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.ask-ai').forEach((el) => el.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function collectEntries(page: HTMLElement): HeadingEntry[] {
  const entries: HeadingEntry[] = [];
  for (const section of Array.from(page.matches('.page[data-deck], .page[data-chapter]') ? page.querySelectorAll('section') : [])) {
    const firstH2 = section.querySelector<HTMLElement>('h2[id]');
    let anchor = firstH2?.id ?? '';
    let sectionTitle = firstH2 ? headingText(firstH2) : '';
    let parentTitle = '';
    for (const heading of Array.from(section.querySelectorAll<HTMLElement>('h2, h3, h4'))) {
      if (heading.closest('.practice-q')?.querySelector('[data-ask-ai-practice]')) continue;
      const level = Number(heading.tagName.slice(1));
      const title = headingText(heading);
      if (!title) continue;
      if (level === 2) sectionTitle = title;
      if (level === 3) parentTitle = title;
      if (heading.id) anchor = heading.id;
      if (!anchor) continue;
      entries.push({
        heading,
        anchor,
        level,
        title,
        sectionTitle,
        parentTitle: level === 4 ? parentTitle : '',
      });
    }
  }
  // PracticeCard 提供题面元数据，不从答案区或用户填写的输入框收集内容。
  for (const target of Array.from(page.querySelectorAll<HTMLElement>('[data-ask-ai-practice]'))) {
    try {
      const practice = JSON.parse(target.dataset.askAiPractice ?? '') as PracticeAskQuestion;
      if (!practice.id || !practice.question) continue;
      entries.push({
        heading: target, anchor: practice.id, title: practice.label || practice.id,
        level: 2, sectionTitle: '', parentTitle: '', practice,
      });
    } catch {
      // 非法元数据不应影响其它题目或章节按钮。
    }
  }
  return entries;
}

/**
 * 为章节标题和 PracticeCard 题面挂「问问 AI」。
 * 平台偏好、菜单、复制逻辑均共用，不绑定具体课程。
 */
export function createAskAiController(course: string): AskAiController {
  let preferred = askProviders[0];
  try {
    const saved = localStorage.getItem(PROVIDER_KEY) ?? localStorage.getItem(LEGACY_PROVIDER_KEY);
    preferred = askProviders.find((provider) => provider.id === saved) ?? preferred;
  } catch {
    // 禁用本地存储时仍可正常提问。
  }

  let page: HTMLElement | null = null;
  let controls: Control[] = [];
  let listeners = false;

  const remember = (provider: AskProvider) => {
    preferred = provider;
    try {
      localStorage.setItem(PROVIDER_KEY, provider.id);
    } catch {
      // 不阻断提问。
    }
    controls.forEach((item) => item.refresh());
  };

  const closeAll = () => controls.forEach((item) => item.close());

  const mount = (entry: HeadingEntry, pageTitle: string): Control => {
    const { heading, anchor, level, title, sectionTitle, parentTitle, practice } = entry;
    const clean = (value: string) => value.replace(/\s*★\s*$/, '').trim();
    const reference = askAiReference(window.location.href, anchor);
    const scope = [pageTitle, level > 2 ? sectionTitle : '', parentTitle]
      .filter(Boolean)
      .map((part) => clean(part))
      .join(' / ');
    const prompt = practice ? buildPracticeAskPrompt(course, pageTitle, practice, reference) : buildAskPrompt(course, scope, clean(title), reference);

    // 外观由 React 岛（库的 GlassButtonGroup）渲染；这里只保留扫描结果、提示词与平台偏好。
    // 菜单不进岛，由本文件命令式填充：查询一律限定到 wrap，别用 heading 的 querySelector。
    const wrap = document.createElement('span');
    wrap.className = 'ask-ai';
    const status = document.createElement('span');
    status.className = 'ask-ai-status';
    status.setAttribute('role', 'status');
    status.hidden = true;
    let menu: HTMLElement | null = null;
    let open = false;

    // 岛挂载前先攒着：mount 末尾的 sync 会比组件的 effect 早
    let apply: ((patch: Partial<AskAiView>) => void) | null = null;
    let pending: Partial<AskAiView>[] = [];
    const handle: AskAiHandle = {
      update: (patch) => {
        if (apply) apply(patch);
        else pending.push(patch);
      },
      subscribe: (next) => {
        apply = next;
        const queued = pending;
        pending = [];
        for (const patch of queued) next(patch);
      },
    };

    const view = (next: Partial<AskAiView> = {}): AskAiView => ({
      href: providerUrl(preferred, prompt),
      providerName: preferred.name,
      hint: canPrefill(preferred, prompt) ? (practice ? '将题面和选项传入 ' : '将知识点标题和链接传入 ') + preferred.name : '复制问题和链接并打开 ' + preferred.name,
      primaryLabel: '向 ' + preferred.name + ' 提问：' + title,
      open,
      ...next,
    });

    function copyQuestion() {
      status.hidden = false;
      status.textContent = '正在复制问题…';
      if (!navigator.clipboard?.writeText) {
        status.textContent = '请手动复制：' + prompt;
        return;
      }
      void navigator.clipboard.writeText(prompt).then(() => {
        status.textContent = '已复制问题和参考链接，可在 AI 中粘贴。';
      }).catch(() => {
        status.textContent = '请手动复制：' + prompt;
      });
    }

    function populateMenu(target: HTMLElement) {
      const menuHeader = document.createElement('span');
      menuHeader.className = 'ask-ai-menu-header';
      menuHeader.textContent = '选择 AI 助手';
      const grid = document.createElement('span');
      grid.className = 'ask-ai-grid';
      target.append(menuHeader, grid);
      for (const provider of askProviders) {
        const link = document.createElement('a');
        link.dataset.provider = provider.id;
        link.href = providerUrl(provider, prompt);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'ask-ai-option';
        const labels = document.createElement('span');
        labels.className = 'ask-ai-labels';
        const name = document.createElement('span');
        name.className = 'ask-ai-name';
        name.textContent = provider.name;
        const mode = document.createElement('small');
        mode.textContent = canPrefill(provider, prompt) ? '直接提问' : '复制并打开';
        labels.append(name, mode);
        link.append(providerIcon(provider), labels, menuIcon('m5 12 4 4L19 6', 'ask-ai-check'));
        link.addEventListener('click', () => {
          remember(provider);
          if (!canPrefill(provider, prompt)) copyQuestion();
          close();
        });
        grid.appendChild(link);
      }
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'ask-ai-copy';
      copy.append(menuIcon('M8 8h12v12H8z M16 8V4H4v12h4'), document.createTextNode('仅复制问题'));
      copy.addEventListener('click', () => {
        copyQuestion();
        close();
      });
      target.appendChild(copy);
    }

    const close = () => {
      open = false;
      if (menu) menu.hidden = true;
      handle.update({ open: false });
    };

    const setOpen = (willOpen: boolean, target: HTMLElement) => {
      if (willOpen && !target.dataset.populated) {
        populateMenu(target);
        target.dataset.populated = '1';
      }
      open = willOpen;
      target.hidden = !willOpen;
      status.hidden = true;
      if (willOpen) {
        target.classList.remove('opens-up');
        const rect = wrap.getBoundingClientRect();
        const below = window.innerHeight - rect.bottom - 12;
        const above = rect.top - 12;
        if (below < target.offsetHeight && above > below) target.classList.add('opens-up');
      }
      handle.update({ open: willOpen });
    };

    /** 把平台偏好写回主按钮，并标出菜单里的选中项 */
    const sync = () => {
      handle.update(view());
      for (const link of Array.from(wrap.querySelectorAll<HTMLAnchorElement>('a[data-provider]'))) {
        const active = link.dataset.provider === preferred.id;
        link.classList.toggle('is-selected', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    };

    // 按钮与菜单是两个独立的 React 根：菜单由本文件命令式填充，放在同一个根里
    // 会在下次重渲染时被冲掉。两个容器节点在这里创建一次，生命周期内不再改动。
    const islandHost = document.createElement('span');
    islandHost.className = 'ask-ai-button';
    const menuHost = document.createElement('span');
    menuHost.className = 'ask-ai-menu';
    menuHost.hidden = true;
    wrap.append(islandHost, menuHost, status);
    menu = menuHost;
    const island = createRoot(islandHost);
    island.render(
      createElement(AskAiButton, {
        initial: view(),
        handle,
        onPrimaryClick: () => {
          if (!canPrefill(preferred, prompt)) copyQuestion();
        },
        onToggle: () => {
          const willOpen = !open;
          closeAll();
          setOpen(willOpen, menuHost);
        },
      }),
    );
    sync();
    if (!practice) heading.classList.add('ask-ai-heading');
    heading.appendChild(wrap);
    return {
      heading,
      wrap,
      refresh: sync,
      close,
      practiceData: heading.dataset.askAiPractice,
      dispose: () => island.unmount(),
    };
  };

  const onOutside = (event: PointerEvent) => {
    if (event.target instanceof Element && !event.target.closest('.ask-ai')) closeAll();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeAll();
  };

  const bindListeners = () => {
    if (listeners) return;
    listeners = true;
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onKey);
  };

  const drop = (control: Control) => {
    control.dispose();
    control.wrap.remove();
    control.heading.classList.remove('ask-ai-heading');
    delete control.heading.dataset.askAi;
  };

  const clear = () => {
    for (const control of controls) drop(control);
    controls = [];
  };

  const scan = () => {
    // 转场时旧页面可能短暂留在 DOM，取最后一个（最新挂载的）章节页。
    const pages = document.querySelectorAll<HTMLElement>(PAGE_SELECTOR);
    const next = pages.length ? pages[pages.length - 1] : null;
    if (next !== page) {
      clear();
      page = next;
    }
    if (!page) return;

    // 复习模式切换会替换 section 节点：清掉已脱离文档的旧控件
    controls = controls.filter((control) => {
      const { heading, wrap, practiceData } = control;
      if (page?.contains(heading) && wrap.parentElement === heading && practiceData === heading.dataset.askAiPractice) return true;
      drop(control);
      return false;
    });

    const h1 = page.querySelector<HTMLElement>('h1');
    const pageTitle = h1 ? headingText(h1) : '在线练习';
    for (const entry of collectEntries(page)) {
      if (entry.heading.dataset.askAi === '1') continue;
      entry.heading.dataset.askAi = '1';
      controls.push(mount(entry, pageTitle));
    }
    if (controls.length) bindListeners();
  };

  const destroy = () => {
    clear();
    page = null;
    if (listeners) {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onKey);
      listeners = false;
    }
  };

  return { scan, destroy };
}
