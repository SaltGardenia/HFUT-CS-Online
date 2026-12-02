import { useEffect, useRef, type RefObject } from 'react';
import renderMathInElement from 'katex/contrib/auto-render';
import 'katex/dist/katex.min.css';

const mathHtmlPattern = /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|(?<!\\)\$(?!\$)[^$\n]+(?<!\\)\$/g;

/** 将公式中的 HTML 特殊字符转义为文本节点，避免 $0<x<1$ 被浏览器当成标签解析。 */
function escapeMathFormula(formula: string): string {
  return formula
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** 幂等地保护 HTML 中的 LaTeX，浏览器解析 HTML 后仍能还原原始公式文本。 */
export function escapeMathHtml(html: string): string {
  return html.replace(mathHtmlPattern, escapeMathFormula);
}

const delimiters = [
  { left: '$$', right: '$$', display: true },
  { left: '\\[', right: '\\]', display: true },
  { left: '\\(', right: '\\)', display: false },
  { left: '$', right: '$', display: false },
];

interface Props {
  html: string;
  enabled?: boolean;
  className?: string;
}

function useMath<T extends HTMLElement>(ref: RefObject<T | null>, enabled: boolean, html: string) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    renderMathInElement(node, { delimiters, throwOnError: false, trust: false });
    for (const formula of node.querySelectorAll<HTMLElement>('.katex')) {
      if (formula.closest('button')) continue;
      formula.tabIndex = 0;
      formula.setAttribute('role', 'button');
      formula.setAttribute('aria-label', '复制 LaTeX 公式');
      formula.title = '点击复制 LaTeX';
      formula.dataset.formula = formula.querySelector('annotation')?.textContent ?? '';
    }
    const copyFormula = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      const formula = target.closest<HTMLElement>('.katex[data-formula]');
      if (!formula || !node.contains(formula) || formula.closest('button')) return;
      const latex = formula.dataset.formula;
      if (latex) void navigator.clipboard?.writeText(latex).catch(() => undefined);
    };
    const onClick = (event: MouseEvent) => copyFormula(event.target);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.closest('.katex[data-formula]')) return;
      event.preventDefault();
      copyFormula(target);
    };
    node.addEventListener('click', onClick);
    node.addEventListener('keydown', onKeyDown);
    return () => {
      node.removeEventListener('click', onClick);
      node.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, html, ref]);
}

export function MathBlock({ html, enabled = true, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useMath(ref, enabled, html);
  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: escapeMathHtml(html) }} />;
}

export function MathInline({ html, enabled = true, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  useMath(ref, enabled, html);
  return <span ref={ref} className={className} dangerouslySetInnerHTML={{ __html: escapeMathHtml(html) }} />;
}
