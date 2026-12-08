/**
 * 前端内容 → 安卓客户端资源导出器。
 *
 * 前端（src/content/**）是唯一事实源：这个脚本用 Node 自带的 TypeScript 类型擦除
 * 直接加载内容模块，产出一份扁平的 内容包（content bundle）写到
 * android/assets/content/。安卓端按「按需读取」的契约设计，和网页的 lazy import 对齐。
 *
 * 用法（在仓库根目录）：node android/tool/export_content.mjs
 * 产物：
 *   android/assets/content/index.json    首页（课程卡片、题库卡片、统计）
 *   android/assets/content/course/<id>.json  一门课（章节+试卷+首页文案）
 *   android/assets/content/quiz/<slug>.json  一套学习通题库
 */
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const OUT = resolve(HERE, '../assets/content');

// ── 让 Node 直接 import 前端的 .ts 模块（只做类型擦除，不做类型检查）───────
// 前端用的是 bundler 风格的「无扩展名导入」（import x from './ch1'），Node 不认；
// 这里照 Vite 的规则补齐 .ts / /index.ts，并允许 import JSON。
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const resolveExt = (base) => {
  for (const cand of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (isFile(cand)) return cand;
  }
  return null;
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL) {
      const base = resolve(dirname(fileURLToPath(context.parentURL)), specifier);
      if (!/\.[a-z]+$/i.test(base)) {
        const hit = resolveExt(base);
        if (hit) return { url: pathToFileURL(hit).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith('file:') && url.endsWith('.json')) {
      return { format: 'module', source: `export default ${readFileSync(fileURLToPath(url), 'utf8')};`, shortCircuit: true };
    }
    if (url.startsWith('file:') && url.endsWith('.ts')) {
      const source = readFileSync(fileURLToPath(url), 'utf8');
      return {
        format: 'module',
        source: stripTypeScriptTypes(source, { mode: 'strip' }),
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});

/** 以 android/tool 为基准解析前端路径 */
const imp = (rel) => import(pathToFileURL(join(REPO, 'src', rel)).href);

// 裸模块名（如 'react'）不应该出现在内容模块里；真出现了就明确报错
const srcOut = await imp('courses/registry.ts');
const { courses } = srcOut;

// ── 工具 ─────────────────────────────────────────────────────────────────
const strip = (html = '') =>
  String(html)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const write = (rel, data) => {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data), 'utf8');
  return JSON.stringify(data).length;
};

/** 章节：只保留安卓端渲染需要的字段（去掉前端专用的 demo 块） */
const chapter = (d) => ({
  id: d.id,
  no: d.no ?? '',
  title: d.title,
  subtitle: d.subtitle ?? '',
  lede: d.lede ?? '',
  toc: (d.toc ?? []).map((t) => ({ id: t.id, text: t.text, level: t.level })),
  sections: (d.sections ?? []).map((s) => ({
    id: s.id,
    heading: s.heading,
    blocks: (s.blocks ?? []).filter((b) => b.type !== 'demo'),
  })),
});

const question = (q) => ({
  id: q.id,
  kind: q.kind,
  label: q.label ?? null,
  revealOnly: q.revealOnly ?? false,
  question: q.question,
  options: q.options ?? null,
  answer: q.answer,
  explanation: q.explanation ?? '',
  tags: q.tags ?? [],
});

const paper = (p) => ({
  id: p.id,
  title: p.title,
  source: p.source ?? '',
  answerSource: p.answerSource ?? '',
  sections: p.sections ?? [],
  intro: p.intro ?? '',
  questions: (p.questions ?? []).map(question),
});

// ── 两代课程外壳 → 统一结构 ────────────────────────────────────────────────
/** 新版 CourseSpec（大二下 12 门课）：home 里带导语与概况卡 */
const fromSpec = (spec) => ({
  name: spec.name,
  base: spec.base,
  tip: spec.tip ?? '',
  unit: spec.unit ?? '章',
  source: '',
  lede: spec.home?.lede ?? '',
  introCards: (spec.home?.cards ?? []).map((c) => ({ title: c.title, body: c.html })),
  chapterBlurbs: spec.home?.blurbs ?? {},
  chapters: spec.chapters.map(chapter),
  papers: spec.papers.map(paper),
  units: spec.units ?? null,
  kindLabel: null,
  tagSections: null,
  suggestions: [],
});

/** 旧版 CourseConfig（其余课程）：config 即数据 */
const fromConfig = (config) => ({
  name: config.name,
  base: config.base,
  tip: config.tip ?? '',
  unit: '章',
  source: config.source ?? '',
  lede: config.lede ?? '',
  introCards: config.introCards ?? [],
  chapterBlurbs: config.chapterBlurbs ?? {},
  chapters: config.chapters.map(chapter),
  papers: config.papers.map(paper),
  units: (config.units ?? []).map((u) => ({ id: u.label, label: u.label, short: u.label, chapters: u.chapterIds })),
  kindLabel: config.kindLabel ?? null,
  tagSections: null,
  suggestions: config.suggestions ?? [],
});

// 只有纯附件课（没有章节内容）不导出成课程包，与网页一样在客户端给诚实空态
const D2X = {
  comp: ['content/courses/comp/index.ts'],
  co: ['content/courses/co/index.ts'],
  emb: ['content/courses/emb/index.ts'],
  ml: ['content/courses/ml/index.ts'],
  ste: ['content/courses/ste/index.ts'],
  comb: ['content/courses/comb/index.ts'],
};

// 大二下 12 门课里 6 门纯附件课在 attachments.ts 里
let attachSpecs = {};
try {
  attachSpecs = await imp('content/courses/attachments.ts');
} catch (e) {
  console.warn('  ! attachments.ts 加载失败（纯附件课将没有课程包）', e.message);
}

const d2xKeys = ['comp', 'co', 'emb', 'ml', 'ste', 'comb', 'cg', 'sma', 'dmt', 'np', 'micro', 'het'];

/** 各门课的数据模块路径（课程入口组件里的 import 对应） */
const CONFIG_MODULES = {
  '/algo': null, // 算法课使用 deck 数组，单独处理
  '/os': ['content/os/index.ts'],
  '/net': ['content/net/index.ts'],
  '/pat': ['content/pat/index.ts'],
  '/ai': ['content/ai/index.ts'],
  '/sa': ['content/sa/index.ts'],
  '/phys': ['content/phys/index.ts'],
  '/ca': ['content/ca/index.ts'],
  '/math': ['content/math/index.ts'],
  '/pd': ['content/pd/index.ts'],
  '/hd': ['content/hd/index.ts'],
  '/nlu': ['content/nlu/index.ts'],
  '/bd': ['content/bd/index.ts'],
  '/cap': ['content/cap/index.ts'],
  '/aie': ['content/aie/index.ts'],
  '/sec': ['content/sec/index.ts'],
  '/db': ['content/db/index.ts'],
  '/se': ['content/se/index.ts'],
  '/st': ['content/st/index.ts'],
  '/py': ['content/py/index.ts'],
  '/dm': ['content/dm/index.ts'],
  '/cm': ['content/cm/index.ts'],
  '/prob': ['content/prob/index.ts'],
  '/asm': ['content/asm/index.ts'],
  '/eda': ['content/eda/index.ts'],
  '/res': ['content/res/index.ts'],
  '/physlab': ['content/physlab/index.ts'],
  '/ds': ['content/ds/index.ts'],
  '/la': ['content/la/index.ts'],
  '/ee': ['content/ee/index.ts'],
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// ── 1. 首页 ───────────────────────────────────────────────────────────────
const catalog = (await imp('content/catalog.ts')).catalog;
const quizbank = await imp('content/quizbank/index.ts');

const index = {
  site: {
    name: 'HFUT-CS-Online',
    sub: '汇总合肥工业大学计算机与信息学院的在线课程资料',
    repo: 'https://github.com/SaltGardenia/HFUT-CS-Online',
  },
  stats: {
    semesters: new Set(catalog.map((c) => c.semester)).size,
    courses: catalog.length,
    files: catalog.reduce((n, c) => n + c.total, 0),
    courseware: catalog.reduce((n, c) => n + c.courseware, 0),
    exams: catalog.reduce((n, c) => n + c.exams, 0),
  },
  quizzes: quizbank.QUIZ_COURSES.map((q) => ({ slug: q.slug, name: q.name, count: q.count })),
  courses: [],
};

// ── 2. 一门课一个包 ────────────────────────────────────────────────────────
let ok = 0;
const failed = [];

/** 模块里找出所有给出章节数组的导出（laChapters / laPapers …） */
const pickCourseData = (mod) => {
  // 各课的导出名不一致：xxxChapters / xxxDecks（讲次）/ hdUnits（单元）/ papers（程序设计艺术）
  const chaptersKey = Object.keys(mod).find((k) => /(chapters|decks|units)$/i.test(k) && Array.isArray(mod[k]));
  const papersKey = Object.keys(mod).find((k) => /(papers|paper)$/i.test(k) && Array.isArray(mod[k]));
  if (!chaptersKey) return null;
  const kindKey = Object.keys(mod).find((k) => /_KIND_LABEL$/.test(k));
  const homeKey = Object.keys(mod).find((k) => /Home$/.test(k) && mod[k] && Array.isArray(mod[k].toc));
  return {
    chapters: mod[chaptersKey],
    papers: papersKey ? mod[papersKey] : [],
    kindLabel: kindKey ? mod[kindKey] : null,
    home: homeKey ? mod[homeKey] : null, // 不少课的导语/概况卡放在一份 home DeckData 里
    suggestions: [],
  };
};

/**
 * py 的 index.ts ↔ config.ts 互相引用，Node 下无论先加载哪个都会读到未初始化的
 * 绑定（前端有打包器帮忙）。这里绕开模块系统：直接签出 index.ts，按 import 逐章取 deck。
 */
const loadPyDecks = async () => {
  const dir = join(REPO, 'src/content/py');
  const text = readFileSync(join(dir, 'index.ts'), 'utf8');
  const imports = new Map([...text.matchAll(/^import\s+(\w+)\s+from\s+'\.\/(\w+)';/gm)].map((m) => [m[1], m[2]]));
  // 形如 `export const pyDecks: DeckData[] = [deck1, deck2, ...];`
  const arr = text.match(/=\s*\[([^\]]*)\]/);
  const order = arr ? arr[1].split(',').map((x) => x.trim()).filter(Boolean) : [];
  const out = [];
  for (const name of order) {
    const file = imports.get(name);
    if (!file) continue;
    const m = await import(pathToFileURL(join(dir, `${file}.ts`)).href);
    out.push(m.default);
  }
  return { chapters: out, papers: [] };
};

for (const c of courses.filter((x) => x.ready)) {
  const id = c.base.replace(/^\//, '');
  const entry = { id, name: c.name, semester: c.semester, base: c.base, source: c.source, redirectsTo: c.redirectsTo ?? null, hasContent: false, chapters: 0, papers: 0, questions: 0 };
  let lastLoadError = null;
  try {
    let data = null;
    if (c.base === '/algo') {
      const mod = await imp('content/index.ts');
      const practice = await imp('content/practice/index.ts');
      data = {
        chapters: mod.decks,
        papers: [
          {
            id: 'algo-practice',
            title: '在线练习',
            source: '本站题库',
            answerSource: '本站整理',
            sections: [],
            questions: practice.practiceQuestions,
          },
        ],
      };
    } else if (c.base === '/py') {
      data = await loadPyDecks();
    } else if (c.base === '/ai') {
      // 课件为 0，只有一份设计报告题库：作为唯一一份「试卷」直接展示
      const mod = await imp('content/ai/index.ts');
      const p = mod.aiPaper;
      data = {
        chapters: [],
        papers: [
          {
            id: p.id,
            title: p.title,
            source: p.source,
            answerSource: p.answerSource,
            sections: [{ title: '全部题目', questionIds: p.questions.map((q) => q.id) }],
            questions: p.questions,
            intro: p.intro,
          },
        ],
      };
    } else if (CONFIG_MODULES[c.base]) {
      // 部分课程把配置拆在 content/<id>/config.ts，它反向 import 本目录的 index
      // （前端有打包器帮忙，Node 会撞上循环初始化的时序），所以两个都试，取先成功的
      const dir = CONFIG_MODULES[c.base][0];
      for (const t of [dir, dir.replace(/index\.ts$/, 'config.ts')]) {
        try {
          data = pickCourseData(await imp(t));
          if (data) break;
        } catch (e) {
          lastLoadError = e; // 两个候选都失败时记下原因
        }
      }
    } else if (d2xKeys.includes(id)) {
      // 约定导出名：<id>Spec（comp / co / emb … 与纯附件课一致）
      const spec = D2X[id] ? (await imp(D2X[id][0]))[`${id}Spec`] : attachSpecs[`${id}Spec`];
      if (spec) {
        const payload = fromSpec(spec);
        if (payload.chapters.length || payload.papers.length) {
          entry.hasContent = true;
          entry.chapters = payload.chapters.length;
          entry.papers = payload.papers.length;
          entry.questions = payload.papers.reduce((n, p) => n + p.questions.length, 0);
          write(`course/${id}.json`, payload);
          ok++;
        }
      }
      index.courses.push(entry);
      continue;
    }
    if (data && (data.chapters.length || (data.papers ?? []).length)) {
      const payload = {
        name: c.name,
        base: c.base,
        tip: `${c.name} · ${c.source}`,
        unit: '章',
        source: c.source,
        lede: data.home?.lede ?? '',
        introCards: (data.home?.sections ?? []).flatMap((sec) => sec.blocks ?? []).filter((b) => b.type === 'html').map((b) => ({ title: '', body: b.html })).slice(0, 3),
        chapterBlurbs: Object.fromEntries(
          data.chapters.map((ch) => [ch.id, (ch.lede ? strip(ch.lede) : '').slice(0, 90)]).filter(([, v]) => v),
        ),
        chapters: data.chapters.map(chapter),
        papers: (data.papers ?? []).map(paper),
        units: null,
        kindLabel: data.kindLabel ?? null,
        tagSections: null,
        suggestions: data.suggestions ?? [],
      };
      entry.hasContent = true;
      entry.chapters = payload.chapters.length;
      entry.papers = payload.papers.length;
      entry.questions = payload.papers.reduce((n, p) => n + p.questions.length, 0);
      write(`course/${id}.json`, payload);
      ok++;
    }
  } catch (e) {
    failed.push(`${c.base}: ${e.message.split('\n')[0]}`);
  }
  // 注册表标了 ready、模块却没给出章节：纯附件课属于预期（客户端给空态），其余要报出来
  if (!entry.hasContent && !failed.some((f) => f.startsWith(`${c.base}:`)) && !(attachSpecs && attachSpecs[`${id}Spec`])) {
    const why = lastLoadError ? lastLoadError.message.split('\n')[0] : '模块未导出章节数组';
    failed.push(`${c.base}: 无内容包（${why}）`);
  }
  index.courses.push(entry);
}

// ── 3. 学习通题库 ─────────────────────────────────────────────────────────
for (const q of quizbank.QUIZ_COURSES) {
  try {
    const list = await q.load();
    write(`quiz/${q.slug}.json`, { slug: q.slug, name: q.name, questions: list });
  } catch (e) {
    failed.push(`quiz ${q.slug}: ${e.message.split('\n')[0]}`);
  }
}


// ── 课程主题色：与网页 tokens.css 同源（一课一色），额外导出给客户端 ────────
const tokens = readFileSync(join(REPO, 'src/styles/tokens.css'), 'utf8');
// 「一课一色」色表就写在 :root 亮色块里（不算声明本身的位置），直接取整块
const lightBlock = tokens.slice(tokens.indexOf(':root {'));
const colorOf = (key) => (lightBlock.match(new RegExp(`--${key}:\\s*(#[0-9a-fA-F]{6})`)) ?? [])[1] ?? null;
for (const c of index.courses) c.accent = colorOf(c.id);

write('index.json', index);

console.log(`课程包 ${ok} 个 / 索引里 ${index.courses.length} 门课 / 题库 ${quizbank.QUIZ_COURSES.length} 套`);
console.log(`统计：${index.stats.semesters} 学期 · ${index.stats.courses} 课 · ${index.stats.files} 文件`);
if (failed.length) console.log('失败：\n  ' + failed.join('\n  '));
