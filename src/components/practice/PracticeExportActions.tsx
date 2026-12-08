import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import renderMathInElement from 'katex/contrib/auto-render';
import type { PracticeQuestion } from '../../content/practice';
import { MathBlock } from './MathContent';
import './ProbabilityStudy.css';
import { GlassButton } from '../liquid-glass';

export interface PracticeExportItem {
  quiz: PracticeQuestion;
  paper?: string;
  label?: string;
}

type PrintMode = 'answers' | 'questions' | null;
const kindNames: Record<string, string> = {
  single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', essay: '解答题',
};
const printDelimiters = [
  { left: '$$', right: '$$', display: true },
  { left: '\\[', right: '\\]', display: true },
  { left: '\\(', right: '\\)', display: false },
  { left: '$', right: '$', display: false },
];

export function htmlToMarkdown(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'").replace(/&amp;/g, '&')
      .trim();
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');

  function renderTable(table: Element): string {
    const rows = Array.from(table.querySelectorAll('tr')).map((row) =>
      Array.from(row.children)
        .filter((cell) => cell.tagName === 'TH' || cell.tagName === 'TD')
        .map((cell) => render(cell).trim().replace(/\|/g, '\\|').replace(/\n+/g, '<br>')),
    ).filter((row) => row.length > 0);
    if (!rows.length) return '';
    const columns = Math.max(...rows.map((row) => row.length));
    const normalized = rows.map((row) => Array.from({ length: columns }, (_, index) => row[index] ?? ''));
    const separator = Array.from({ length: columns }, () => '---');
    return [
      '| ' + normalized[0].join(' | ') + ' |',
      '| ' + separator.join(' | ') + ' |',
      ...normalized.slice(1).map((row) => '| ' + row.join(' | ') + ' |'),
    ].join('\n') + '\n\n';
  }

  function render(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof Element)) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'table') return renderTable(node);
    if (tag === 'br') return '\n';
    if (tag === 'hr') return '\n\n---\n\n';
    if (tag === 'img') {
      const src = node.getAttribute('src') ?? '';
      const alt = node.getAttribute('alt') ?? '';
      return src ? '![' + alt.replace(/\]/g, '\\]') + '](' + src + ')' : '';
    }

    const children = Array.from(node.childNodes).map(render).join('');
    switch (tag) {
      case 'strong':
      case 'b': return '**' + children + '**';
      case 'em':
      case 'i': return '*' + children + '*';
      case 'code': {
        const tick = String.fromCharCode(96);
        return tick + children.replace(new RegExp(tick, 'g'), '\\' + tick) + tick;
      }
      case 'pre': {
        const fence = String.fromCharCode(96).repeat(3);
        return fence + '\n' + (node.textContent ?? '').replace(/\n+$/, '') + '\n' + fence + '\n\n';
      }
      case 'li': return '- ' + children.trim() + '\n';
      case 'ul':
      case 'ol': return children.trim() + '\n\n';
      case 'p':
      case 'div':
      case 'section': return children.trim() + '\n\n';
      case 'blockquote':
        return children.trim().split('\n').map((line) => '> ' + line).join('\n') + '\n\n';
      case 'h1': return '# ' + children.trim() + '\n\n';
      case 'h2': return '## ' + children.trim() + '\n\n';
      case 'h3': return '### ' + children.trim() + '\n\n';
      case 'h4': return '#### ' + children.trim() + '\n\n';
      case 'h5': return '##### ' + children.trim() + '\n\n';
      case 'h6': return '###### ' + children.trim() + '\n\n';
      case 'sup': return '^{' + children + '}';
      case 'sub': return '_{' + children + '}';
      case 'a': {
        const href = node.getAttribute('href');
        return href ? '[' + children + '](' + href + ')' : children;
      }
      default: return children;
    }
  }

  return render(doc.body)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function toMarkdown(items: PracticeExportItem[], title: string): string {
  const sections = items.map(({ quiz, paper, label }, index) => {
    const options = (quiz.options ?? []).map((option, optionIndex) =>
      String.fromCharCode(65 + optionIndex) + '. ' + htmlToMarkdown(option)).join('\n');
    const meta = [
      paper, label || quiz.label || kindNames[quiz.kind],
      kindNames[quiz.kind] || quiz.kind, quiz.tags.map((tag) => tag.text).join('、'),
    ].filter(Boolean).join(' · ');
    const answer = htmlToMarkdown(quiz.answer);
    const explanation = htmlToMarkdown(quiz.explanation);
    return [
      '## 第 ' + (index + 1) + ' 题', '**' + meta + '**',
      htmlToMarkdown(quiz.question), options, '### 参考答案', answer,
      explanation ? '### 解析 / 解题技巧\n\n' + explanation : '',
    ].filter(Boolean).join('\n\n');
  });
  return '# ' + title + '\n\n' + sections.join('\n\n---\n\n') + '\n';
}

function safeFilename(value: string): string {
  return value.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '-').slice(0, 72) || '练习题';
}

export default function PracticeExportActions({
  items, title, math = false,
}: {
  items: PracticeExportItem[];
  title: string;
  math?: boolean;
}) {
  const [printMode, setPrintMode] = useState<PrintMode>(null);
  const printRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!printMode) return;
    let cancelled = false;
    const finish = () => setPrintMode(null);
    const waitForFrame = () => new Promise<void>((resolve) => {
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => resolve());
      } else {
        window.setTimeout(resolve, 0);
      }
    });
    const prepareAndPrint = async () => {
      try {
        if (document.fonts?.ready) await document.fonts.ready;
        await waitForFrame();
        const root = printRootRef.current;
        if (root) {
          renderMathInElement(root, {
            delimiters: printDelimiters,
            throwOnError: false,
            trust: false,
          });
        }
        await waitForFrame();
        if (cancelled) return;
        if (typeof window.print === 'function') window.print();
        else finish();
      } catch {
        if (!cancelled) finish();
      }
    };

    window.addEventListener('afterprint', finish);
    const timer = window.setTimeout(() => { void prepareAndPrint(); }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', finish);
    };
  }, [printMode]);

  if (!items.length) return null;

  const exportMarkdown = () => {
    const blob = new Blob([toMarkdown(items, title)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename(title) + '.md';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const printDocument = printMode && typeof document !== 'undefined'
    ? createPortal(
      <div className="practice-print-root" data-print-mode={printMode} ref={printRootRef}>
        <h1>{title}{printMode === 'questions' ? ' · 答题版' : ''}</h1>
        {items.map(({ quiz, paper, label }, index) => (
          <section className="practice-print-question" data-kind={quiz.kind} key={quiz.id}>
            <h2>第 {index + 1} 题</h2>
            <p className="practice-print-meta">
              {[paper, label || quiz.label || kindNames[quiz.kind], kindNames[quiz.kind], quiz.tags.map((tag) => tag.text).join('、')]
                .filter(Boolean).join(' · ')}
            </p>
            <MathBlock html={quiz.question} enabled={math} />
            {quiz.options?.length ? (
              <ol className="practice-print-options" type="A">
                {quiz.options.map((option, optionIndex) => (
                  <li key={optionIndex}><MathBlock html={option} enabled={math} /></li>
                ))}
              </ol>
            ) : null}
            {printMode === 'answers' && (
              <>
                <h3>参考答案</h3>
                <MathBlock html={quiz.answer} enabled={math} />
                {quiz.explanation.trim() && (
                  <>
                    <h3>解析 / 解题技巧</h3>
                    <MathBlock html={quiz.explanation} enabled={math} />
                  </>
                )}
              </>
            )}
            {printMode === 'questions' && (
              <div className="practice-print-response" data-kind={quiz.kind}>
                <strong>作答：</strong>
                <div className="practice-print-writing-lines">
                  {Array.from({ length: quiz.kind === 'essay' ? 5 : quiz.kind === 'fill' ? 2 : 1 }, (_, line) => (
                    <span key={line} />
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>,
      document.body,
    )
    : null;

  return (
    <>
      <div className="practice-export-actions" aria-label="题目导出">
        <GlassButton size="sm" type="button" onClick={exportMarkdown}>导出 Markdown</GlassButton>
        <GlassButton size="sm" type="button" onClick={() => setPrintMode('answers')}>打印 / 保存 PDF</GlassButton>
        <GlassButton size="sm" type="button" onClick={() => setPrintMode('questions')}>打印答题版</GlassButton>
      </div>
      {printDocument}
    </>
  );
}
