/** 生成「问问 AI」的提示词与定位链接：只带课程/知识点标题与锚点，不复制正文或私有参数。 */

export interface AskReference {
  url: string;
  source: boolean;
}

const SOURCE_REPO = 'https://github.com/Junpgle/HFUT-CS-Online';

function isLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host.includes('.') || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') ||
      host === 'localhost' || host === '::1' || host.includes(':')) return true;
  return /^(127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|0\.)/.test(host);
}

/**
 * 知识点定位链接：保留当前 hash 路由与复习模式（view），只把 s 换成目标锚点。
 * 本地、私网与 file:// 页面无法被远端 AI 读取，回退到公开仓库。
 */
export function askAiReference(href: string, anchor: string): AskReference {
  try {
    const url = new URL(href);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !isLocalHost(url.hostname)) {
      url.username = '';
      url.password = '';
      url.search = '';
      const hash = url.hash.replace(/^#/, '');
      const queryAt = hash.indexOf('?');
      const path = queryAt < 0 ? hash : hash.slice(0, queryAt);
      const current = new URLSearchParams(queryAt < 0 ? '' : hash.slice(queryAt + 1));
      const next = new URLSearchParams();
      const view = current.get('view');
      if (view) next.set('view', view);
      next.set('s', anchor);
      url.hash = path + '?' + next.toString();
      return { url: url.href, source: false };
    }
  } catch {
    // 本地文件或开发页面无法被远端 AI 抓取。
  }
  return { url: SOURCE_REPO, source: true };
}

export function buildAskPrompt(course: string, scope: string, title: string, reference: AskReference): string {
  const courseLabel = course.trim() || '本课程';
  return '请通俗地讲解' + courseLabel + '（' + scope + '）中的「' + title + '」，并举一个具体例子。\n\n' +
    (reference.source ? '当前为本地页面，公开讲义源码参考：' : '当前知识点链接：') + reference.url +
    '\n请尽量联网阅读链接中的相应内容，结合该讲义解释；如果无法访问或提取正文，请明确说明，并根据知识点标题讲解，不要假称已阅读。';
}

/** 在线练习仅使用公开题面，不读取用户作答、正确答案、解析或学习记录。 */
export interface PracticeAskQuestion {
  id: string;
  label: string;
  question: string;
  options?: readonly string[];
  diagram?: string;
}

/** 在惰性 template 内提取题面文字，不执行 HTML、不加载图片；保留公式、表格及代码的边界。 */
function practiceText(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  template.content.querySelectorAll('script, style, noscript').forEach(node => node.remove());
  template.content.querySelectorAll('img').forEach(node => {
    node.replaceWith(document.createTextNode('[图片' + (node.alt ? '：' + node.alt : '') + ']'));
  });
  template.content.querySelectorAll('svg').forEach(node => {
    const labels = Array.from(node.querySelectorAll('text')).map(el => el.textContent?.trim()).filter(Boolean);
    node.replaceWith(document.createTextNode('[图示' + (labels.length ? '：' + labels.join('；') : '') + ']'));
  });
  template.content.querySelectorAll('sup, sub').forEach(node => {
    node.replaceWith(document.createTextNode((node.tagName === 'SUP' ? '^(' : '_(') + node.textContent + ')'));
  });
  template.content.querySelectorAll('br').forEach(node => node.replaceWith(document.createTextNode('\n')));
  template.content.querySelectorAll('p, div, li, tr, pre, h2, h3, h4, figcaption').forEach(node => {
    node.before(document.createTextNode('\n'));
    node.after(document.createTextNode('\n'));
  });
  template.content.querySelectorAll('td, th').forEach(node => node.after(document.createTextNode(' | ')));
  return (template.content.textContent ?? '').replace(/\n[ \t]*\n+/g, '\n\n').trim();
}

export function buildPracticeAskPrompt(course: string, scope: string, quiz: PracticeAskQuestion, reference: AskReference): string {
  const context = [course.trim() || '本课程', scope, quiz.label].filter(Boolean).join(' / ');
  const options = quiz.options?.map((option, index) => String.fromCharCode(65 + index) + '. ' + practiceText(option)).join('\n');
  const figure = quiz.diagram ? practiceText(quiz.diagram) : '';
  return '请讲解以下在线练习题，先说明考查的知识点，再逐步分析解题思路和结论；选择题请分析各选项。若题目存在歧义，请指出。' +
    '\n\n课程与题号：' + context + '\n题目 ID：' + quiz.id +
    '\n题干：\n' + practiceText(quiz.question) +
    (options ? '\n\n选项：\n' + options : '') +
    (figure ? '\n\n题干附图文字：\n' + figure : '') +
    '\n\n' + (reference.source ? '当前为本地页面，公开题库源码参考：' : '当前练习页参考链接：') + reference.url +
    '\n如涉及图片、拓扑、公式或表格，请结合原题核实；仅凭文字不能确定图形关系时请明确指出，不要假称已阅读原图。';
}
