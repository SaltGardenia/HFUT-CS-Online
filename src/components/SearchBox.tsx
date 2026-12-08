import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { decks, homeData } from '../content';
import { practiceQuestions } from '../content/practice';
import { decodeEntities } from '../lib/text';
import { appendOutlineIndex, appendPaperIndex, findSearchResults, searchSnippet, outlineResultPath, currentSearchUnit } from '../lib/outlineSearch';
import { IconSearch } from './icons';
import { makeSearchOrigin, rememberSearchOrigin } from '../lib/searchNavigation';
import { GlassSearch, type GlassSearchItem, type GlassSearchLayer } from './liquid-glass';

export interface SearchIndexItem {
  kind: '章节' | '动画' | '题目' | '试卷' | '方向' | '正文' | '附件';
  /** 所属讲次/章节 id；null = 课程首页 */
  unit: string | null;
  unitTitle: string;
  sectionId: string;
  /** 正文命中的知识点标题，与实际跳转锚点对应；试题命中是「第 N 题 · 题型」标签 */
  sectionTitle?: string;
  /** 正文所在的二级标题（H2），即使实际命中在 H3 下也保留。 */
  parentSectionTitle?: string;
  /** 试题命中的题目 id：练习页 ?s= 深链，本条按长文本渲染（试卷名 + 题号 + 摘要） */
  questionId?: string;
  text: string;
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** 算法课的搜索索引：各讲目录 / 动画 / 自测题 / 在线练习题库 + 总目录 */
export function buildAlgoIndex(): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];
  for (const deck of decks) {
    appendOutlineIndex(items, deck);
    const demoSection = new Map<string, string>();
    const quizSectionIds = new Set<string>();
    for (const sec of deck.sections) {
      for (const b of sec.blocks) {
        if (b.type === 'demo' && !demoSection.has(b.name)) demoSection.set(b.name, sec.id);
        if (b.type === 'quiz') quizSectionIds.add(sec.id);
      }
    }
    for (const t of deck.toc) {
      items.push({ kind: '章节', unit: deck.id, unitTitle: decodeEntities(deck.title), sectionId: t.id, text: decodeEntities(t.text) });
    }
    for (const [name, secId] of demoSection) {
      const block = deck.sections.flatMap((s) => s.blocks).find((b) => b.type === 'demo' && b.name === name);
      const title = block && block.type === 'demo' ? decodeEntities(block.title) : name;
      items.push({ kind: '动画', unit: deck.id, unitTitle: decodeEntities(deck.title), sectionId: secId, text: title });
    }
    for (const sec of deck.sections) {
      if (!quizSectionIds.has(sec.id)) continue;
      for (const b of sec.blocks) {
        if (b.type !== 'quiz') continue;
        items.push({
          kind: '题目',
          unit: deck.id,
          unitTitle: decodeEntities(deck.title),
          sectionId: sec.id,
          text: decodeEntities(stripTags(b.quiz.question)).slice(0, 64),
        });
      }
    }
  }
  appendOutlineIndex(items, homeData, '总目录', null);
  for (const t of homeData.toc) {
    items.push({ kind: '章节', unit: null, unitTitle: '总目录', sectionId: t.id, text: decodeEntities(t.text) });
  }
  // 在线练习题库（420 题）：题干/选项/解析整段可检索，命中后深链到具体题
  appendPaperIndex(items, [{ id: 'bank', title: '在线练习 · 题库', questions: practiceQuestions }]);
  return items;
}

interface Props {
  /** 搜索索引（由各课程自行构建） */
  index: SearchIndexItem[];
  /** 条目 → 跳转路由 */
  linkTo: (item: SearchIndexItem) => string;
}

/**
 * 顶栏内联搜索框：点击在原位展开输入框，有搜索词时下拉展示匹配结果。

/**
 * 顶栏搜索：直接用库的 GlassSearch（常驻展开的输入框，结果在原位向下长出，
 * 一整块玻璃）。索引与跳转仍由课程注入，本组件只负责把索引喂给库、把选中项交回给路由。
 */
/** 课程的搜索索引与跳转：侧栏搜索框从这里取，避免几十个 SidebarContent 调用点各传一遍 */
export interface SearchSource {
  index: SearchIndexItem[];
  linkTo: (item: SearchIndexItem) => string;
}

const SearchSourceCtx = createContext<SearchSource | null>(null);

export function SearchSourceProvider({ value, children }: { value: SearchSource; children: ReactNode }) {
  return <SearchSourceCtx.Provider value={value}>{children}</SearchSourceCtx.Provider>;
}

/** 有索引时返回搜索源；没有（如纯附件课程）返回 null，调用方据此不渲染搜索框 */
export function useSearchSource(): SearchSource | null {
  return useContext(SearchSourceCtx);
}

export default function SearchBox({ index, linkTo }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUnit = currentSearchUnit(location.pathname);
  const [query, setQuery] = useState('');

  // 命中项按「标题 + 摘要」喂给库：label 是标题（库按 label 排序），description 显示在下面，
  // keywords 放摘要，使正文里的关键词同样能搜到。
  const results = useMemo(
    () => findSearchResults(index, query, 50, currentUnit),
    [index, query, currentUnit],
  );

  const layers = useMemo<GlassSearchLayer[]>(() => {
    // 结果按 kind 归到一个图层里展示；库的分层是「多来源并列」，这里只有一个来源。
    //
    // 库的 rank() 只拿 label 和 keywords 打分，而我们的命中大多发生在正文里，
    // 章节标题本身不含关键词。所以 label 用「章节 · 命中摘要」拼出可读的一行，
    // 既能让库按命中排序，也让用户一眼看到命中上下文。
    const items: GlassSearchItem[] = results.map((item) => {
      const path = outlineResultPath(item);
      const heading = item.questionId
        ? `${item.unitTitle} · ${item.sectionTitle ?? ''}`.trim()
        : path.heading || item.unitTitle;
      const snippet = searchSnippet(item.text, query);
      const label = snippet && snippet !== heading ? `${heading} · ${snippet}` : heading;
      return {
        value: `${item.unit ?? ''}|${item.sectionId}|${item.questionId ?? ''}`,
        label: label || item.text.slice(0, 60),
        // 每行左侧显示命中类型（章节 / 正文 / 题目…），比重复的放大镜有信息量
        icon: <span className="search-kind">{item.kind}</span>,
        keywords: [item.kind, item.unitTitle, snippet, item.text].filter(Boolean),
      };
    });
    return [
      {
        value: 'course',
        label: '本课程',
        // 图层自身的图标只在图层条/水滴上出现；这里给空的搜索标记即可
        icon: <IconSearch size={18} />,
        items,
      },
    ];
  }, [results, query]);

  const onAction = (picked: GlassSearchItem) => {
    const item = results.find(
      (r) => `${r.unit ?? ''}|${r.sectionId}|${r.questionId ?? ''}` === picked.value,
    );
    if (!item) return;
    const target = linkTo(item);
    if (target === location.pathname + location.search + location.hash) return;
    const origin = makeSearchOrigin(location, window.scrollY);
    rememberSearchOrigin(origin);
    navigate(target, { state: { searchOrigin: origin } });
  };

  return (
    <GlassSearch
      label="搜索关键词"
      placeholder="搜索本课程"
      className="search-glass-search"
      layers={layers}
      onQueryChange={setQuery}
      onAction={onAction}
      empty="没有匹配的内容"
    />
  );
}

