import { useEffect, useState } from 'react';
import { chapters } from '../../content/prob/formulas';
import { MathBlock } from '../practice/MathContent';
import './ProbabilityFormulaBook.css';

const chapterId = (index: number) => `prob-formula-chapter-${index}`;

/** 目录已单独显示两位数字序号，标题中只保留专题名称，避免「01 一、」重复编号。 */
const chapterDisplayTitle = (title: string) => title.replace(/^[一二三四五六七八九十]+[、.．]\s*/, '');

/** 计算内容区实际可见的顶部边界，手机端还要避开吸顶的专题目录。 */
function getStickyContentOffset() {
  const topbar = document.querySelector<HTMLElement>('.topbar');
  const sidebar = document.querySelector<HTMLElement>('.prob-formula-sidebar');
  const topbarRect = topbar?.getBoundingClientRect();
  const topbarBottom = topbarRect?.bottom || Number.parseFloat(
    window.getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'),
  ) || 64;
  const isMobile = window.matchMedia?.('(max-width: 760px)').matches ?? window.innerWidth <= 760;
  const sidebarBottom = isMobile ? sidebar?.getBoundingClientRect().bottom ?? 0 : 0;

  return Math.max(topbarBottom, sidebarBottom) + 20;
}

export default function ProbabilityFormulaBook() {
  const [activeChapter, setActiveChapter] = useState(0);

  const scrollToChapter = (index: number) => {
    const section = document.getElementById(chapterId(index));
    if (!section) return;

    setActiveChapter(index);
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const top = window.scrollY + section.getBoundingClientRect().top - getStickyContentOffset();

    // 使用实际吸顶目录的底边计算偏移，避免手机端标题滚到目录栏下面。
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  // 根据当前滚动位置同步目录高亮，并以实际固定栏底边作为可见区域起点。
  useEffect(() => {
    const updateActiveChapter = () => {
      const offset = getStickyContentOffset() + 8;
      let current = 0;

      chapters.forEach((_, index) => {
        const section = document.getElementById(chapterId(index));
        if (section && section.getBoundingClientRect().top <= offset) current = index;
      });

      setActiveChapter((previous) => (previous === current ? previous : current));
    };

    window.addEventListener('scroll', updateActiveChapter, { passive: true });
    window.addEventListener('resize', updateActiveChapter);
    updateActiveChapter();

    return () => {
      window.removeEventListener('scroll', updateActiveChapter);
      window.removeEventListener('resize', updateActiveChapter);
    };
  }, []);

  return (
    <div className="page prob-formula-book">
      <header className="prob-formula-heading">
        <h1>概率论公式手册</h1>
        <p className="lede">八个专题的公式、常见分布、数字特征与抽样分布一次展开。点击左侧目录快速定位，点击公式可复制 LaTeX。</p>
      </header>

      <div className="prob-formula-layout">
        <aside className="prob-formula-sidebar material">
          <div className="prob-formula-sidebar-heading">
            <strong>专题目录</strong>
            <span>共 {chapters.length} 个专题</span>
          </div>
          <nav className="prob-formula-toc" aria-label="公式手册目录">
            {chapters.map((chapter, index) => (
              <button
                key={chapter.title}
                type="button"
                className="prob-formula-toc-item"
                data-active={activeChapter === index ? 'true' : undefined}
                aria-current={activeChapter === index ? 'location' : undefined}
                onClick={() => scrollToChapter(index)}
              >
                <span className="prob-formula-toc-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="prob-formula-toc-title">{chapterDisplayTitle(chapter.title)}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="prob-formula-content">
          {chapters.map((chapter, index) => (
            <section
              className="prob-formula-chapter"
              id={chapterId(index)}
              key={chapter.title}
              data-chapter-index={index}
            >
              <h2 className="prob-formula-chapter-title">{chapter.title}</h2>
              {chapter.pages.map((html, pageIndex) => (
                <MathBlock
                  key={`${chapter.title}-${pageIndex}`}
                  html={html}
                  className="prob-formula-page material"
                />
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
