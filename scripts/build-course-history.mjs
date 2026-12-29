/* 构建期聚合每门课程的 Git 提交历史，生成 public/course-history.json。
 * 浏览器只读取本站静态 JSON，不再直接请求 GitHub API。
 * GitHub API 仅在构建阶段使用 GITHUB_TOKEN；单个上游不可用时保留其他来源的结果。
 *
 * 增量：每门课算一个「内容指纹」（本仓库的课程源码 + 该课附件清单），指纹没变的
 * 课程直接复用上次生成的条目，一次 API 都不打；只有内容变了的课程才重新拉提交历史。
 * 上游仓库自身的新提交靠 COURSE_HISTORY_MAX_AGE_HOURS（默认 168 小时）整份重建来收。
 * 手动重跑：`npm run course-history -- --force`（全部）或 `--course=/mv,/os`（指定课程）。 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REGISTRY_FILE = join(ROOT, '..', 'src', 'courses', 'registry.ts');
const OUTPUT_FILE = join(ROOT, '..', 'public', 'course-history.json');
const PAGE_SIZE = 100;
const MAX_PAGES = 1000;
const CONCURRENCY = 4;
const DEFAULT_UPSTREAM_REFRESH_HOURS = 168;
const HISTORY_SCHEMA_VERSION = 6;
const CHAPTER_HISTORY_LIMIT = 8;

/** 个别课程会把旧的源码章节重编号后再组合，不能只按源码里的 id 直接归属。 */
const CHAPTER_SOURCE_OVERRIDES = {
  '/net': {
    ch1: 'src/content/net/ch1.ts',
    ch2: 'src/content/net/ch2.ts',
    ch3: 'src/content/net/ch3.ts',
    ch4: 'src/content/net/ch4.ts',
    ch5: 'src/content/net/ch5-lan.ts',
    ch6: 'src/content/net/ch5.ts',
    ch7: 'src/content/net/ch6.ts',
    ch8: 'src/content/net/ch7.ts',
  },
};

const SOURCE_REPOS = {
  self: { owner: 'SaltGardenia', repo: 'HFUT-CS-Online', branch: 'main' },
  sunmiao: { owner: 'sunmiao0301', repo: 'HFUT-CS', branch: 'main' },
  styitches: { owner: 'styitches', repo: 'HFUT-CS', branch: 'master' },
  mox: { owner: 'mox-hub', repo: 'hfut-cs', branch: 'master' },
  luna: { owner: 'Tuning-Luna', repo: 'HFUT_XC_Study_Things', branch: 'main' },
};

const HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'hfut-cs-online-course-history-builder',
  ...(process.env.GITHUB_TOKEN || process.env.GH_TOKEN
    ? { Authorization: 'Bearer ' + (process.env.GITHUB_TOKEN || process.env.GH_TOKEN) }
    : {}),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let quotaExhausted = false;

function readCourses() {
  const source = readFileSync(REGISTRY_FILE, 'utf8');
  const pattern = /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*semester:\s*'([^']+)',\s*base:\s*'([^']+)'/g;
  const courses = [...source.matchAll(pattern)].map((match) => ({
    id: match[1],
    name: match[2],
    semester: match[3],
    base: match[4],
  }));

  if (courses.length === 0) {
    throw new Error('无法从 src/courses/registry.ts 读取课程注册表');
  }
  return courses;
}

function getContentPaths(base) {
  if (base === '/algo') {
    return [
      'src/content/home.ts',
      ...Array.from({ length: 8 }, (_, index) => 'src/content/deck' + (index + 1) + '.ts'),
      'src/content/practice',
    ].filter((path) => existsSync(join(ROOT, '..', path)));
  }

  const slug = base.replace(/^\//, '');
  return [
    'src/content/' + slug,
    'src/content/courses/' + slug,
  ].filter((path) => existsSync(join(ROOT, '..', path)));
}

/** 扫描课程内容源码，得到「课程 base → 章节 id → Git 路径」映射，供章节级更新时间复用。 */
export function collectChapterSourcePaths() {
  const result = {};
  for (const course of readCourses()) {
    if (CHAPTER_SOURCE_OVERRIDES[course.base]) {
      result[course.base] = { ...CHAPTER_SOURCE_OVERRIDES[course.base] };
      continue;
    }

    const chapters = new Map();
    for (const contentPath of getContentPaths(course.base)) {
      const absolutePath = join(ROOT, '..', contentPath);
      if (!existsSync(absolutePath)) continue;
      const files = statSync(absolutePath).isFile()
        ? [contentPath]
        : readdirSync(absolutePath)
            .filter((name) => name.endsWith('.ts'))
            .sort()
            .map((name) => contentPath + '/' + name);

      for (const file of files) {
        if (/^(?:home|index|types)\.ts$/.test(posix.basename(file))) continue;
        const source = readFileSync(join(ROOT, '..', file), 'utf8');
        const declarationPattern = /^(?:export\s+)?const\s+\w+\s*:\s*([\w.<>| ]+?)\s*=\s*\{/gm;
        const declarations = [...source.matchAll(declarationPattern)];
        for (let index = 0; index < declarations.length; index += 1) {
          const match = declarations[index];
          const typeName = match[1].trim();
          if (!/(?:DeckData|\w*Deck|\w*Chapter)$/.test(typeName)) continue;
          const body = source.slice(
            match.index,
            index + 1 < declarations.length ? declarations[index + 1].index : source.length,
          );
          const chapterId = body.match(/^\s{2}id:\s*(['"])([^'"]+)\1/m)?.[2];
          if (
            !chapterId
            || chapterId === 'home'
            || !/^\s{2}toc:\s*/m.test(body)
            || !/^\s{2}sections:\s*/m.test(body)
          ) {
            continue;
          }
          chapters.set(chapterId, file.replace(/\\/g, '/'));
        }
      }
    }
    if (chapters.size > 0) result[course.base] = Object.fromEntries(chapters);
  }
  return result;
}

function commonDirectory(paths) {
  const directories = paths
    .map((path) => posix.dirname(path.replace(/\\/g, '/').replace(/^\/+/, '')))
    .filter((path) => path && path !== '.')
    .map((path) => path.split('/'));

  if (directories.length === 0) return null;

  let length = 0;
  while (
    directories.every((parts) =>
      parts[length] !== undefined && parts[length] === directories[0][length],
    )
  ) {
    length += 1;
  }

  return length > 0 ? directories[0].slice(0, length).join('/') : null;
}

function readAttachmentSources(course) {
  const filename = course.semester + '__' + course.name + '.json';
  const manifestFile = join(ROOT, '..', 'public', 'attachments', filename);
  if (!existsSync(manifestFile)) return { sources: [], ok: true };

  try {
    const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
    if (!Array.isArray(manifest.cats)) return { sources: [], ok: false };

    const pathsByRepo = new Map();
    const walk = (nodes) => {
      for (const node of nodes || []) {
        if (Array.isArray(node.c) && node.c.length > 0) {
          walk(node.c);
        } else if (node.r && node.sp && Object.hasOwn(SOURCE_REPOS, node.r)) {
          const paths = pathsByRepo.get(node.r) || [];
          paths.push(node.sp);
          pathsByRepo.set(node.r, paths);
        }
      }
    };
    for (const category of manifest.cats) walk(category.tree || []);

    const sources = [];
    for (const [repoKey, paths] of pathsByRepo) {
      const path = commonDirectory(paths);
      if (path) sources.push({ repoKey, path });
    }
    return { sources, ok: true };
  } catch (error) {
    console.warn('[course-history] ' + filename + ': ' + error.message);
    return { sources: [], ok: false };
  }
}

function githubLoginFromEmail(email) {
  return email?.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i)?.[1];
}

export function toUpdate(commit, sourceLabels) {
  const date = commit.commit?.author?.date || commit.commit?.committer?.date || '';
  if (!commit.sha || !date || !commit.html_url) return null;
  const message = (commit.commit?.message || '').split(/\r?\n/, 1)[0].trim();
  const login = commit.author?.login || githubLoginFromEmail(commit.commit?.author?.email);
  return {
    sha: commit.sha,
    date,
    author: login || commit.commit?.author?.name || commit.commit?.committer?.name || '未知作者',
    authorUrl: commit.author?.html_url || (login ? 'https://github.com/' + login : undefined),
    message: message || '更新课程资料',
    url: commit.html_url,
    sources: sourceLabels,
  };
}

export function toContributorCommits(commit) {
  if (!commit.sha) return [];
  const date = commit.commit?.author?.date || commit.commit?.committer?.date || '';
  if (!date) return [];

  const primaryName = commit.commit?.author?.name
    || commit.author?.login
    || commit.commit?.committer?.name
    || '';
  const primaryLogin = commit.author?.login || githubLoginFromEmail(commit.commit?.author?.email);
  const contributors = primaryName
    ? [{
        sha: commit.sha,
        name: primaryName,
        login: primaryLogin || undefined,
        avatarUrl: commit.author?.avatar_url || (primaryLogin ? 'https://github.com/' + primaryLogin + '.png' : undefined),
        profileUrl: commit.author?.html_url || (primaryLogin ? 'https://github.com/' + primaryLogin : undefined),
        date,
      }]
    : [];

  const message = commit.commit?.message || '';
  const pattern = /^Co-authored-by:\s*(.*?)\s*<([^>]+)>/gim;
  for (const match of message.matchAll(pattern)) {
    const name = match[1]?.trim();
    const email = match[2]?.trim() || '';
    if (!name) continue;
    const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
    const login = noreply?.[1];
    contributors.push({
      sha: commit.sha,
      name,
      login,
      avatarUrl: login ? 'https://github.com/' + login + '.png' : undefined,
      profileUrl: login ? 'https://github.com/' + login : undefined,
      date,
    });
  }

  return contributors;
}

async function requestPage(url, sourceKey, page) {
  if (quotaExhausted) return { ok: false, commits: [] };
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: HEADERS });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload)) return { ok: true, commits: payload };
        console.warn('[course-history] ' + sourceKey + ' 第 ' + page + ' 页返回了非数组数据');
        return { ok: false, commits: [] };
      }

      const remaining = response.headers.get('x-ratelimit-remaining');
      const retryAfter = Number(response.headers.get('retry-after') || 0);
      if ((response.status === 403 || response.status === 429) && remaining === '0') {
        if (!quotaExhausted) {
          quotaExhausted = true;
          console.warn('[course-history] GitHub API 额度耗尽，停止读取剩余来源');
        }
        return { ok: false, commits: [] };
      }
      if (response.status !== 429 && response.status !== 403 && response.status < 500) {
        console.warn('[course-history] ' + sourceKey + ' HTTP ' + response.status);
        return { ok: false, commits: [] };
      }
      if (attempt === 3) {
        console.warn('[course-history] ' + sourceKey + ' HTTP ' + response.status + '，重试耗尽');
        return { ok: false, commits: [] };
      }
      await sleep(Math.max(retryAfter * 1000, attempt * 1000));
    } catch (error) {
      if (attempt === 3) {
        console.warn('[course-history] ' + sourceKey + ': ' + error.message);
        return { ok: false, commits: [] };
      }
      await sleep(attempt * 1000);
    }
  }
  return { ok: false, commits: [] };
}

async function fetchSourceHistory(source) {
  const repo = SOURCE_REPOS[source.repoKey];
  const records = [];
  const contributions = [];
  let page = 1;

  while (page <= MAX_PAGES) {
    const params = new URLSearchParams({
      sha: repo.branch,
      path: source.path,
      per_page: String(PAGE_SIZE),
      page: String(page),
    });
    const url = 'https://api.github.com/repos/' + repo.owner + '/' + repo.repo
      + '/commits?' + params.toString();
    const response = await requestPage(url, source.key, page);
    if (!response.ok) {
      return { records, contributions, ok: page > 1, complete: false };
    }

    const commits = response.commits;
    if (page === 1) {
      records.push(
        ...commits.slice(0, 8)
          .map((commit) => toUpdate(commit, [...source.labels]))
          .filter(Boolean),
      );
    }
    contributions.push(...commits.flatMap(toContributorCommits));

    if (commits.length < PAGE_SIZE) {
      return { records, contributions, ok: true, complete: true };
    }
    page += 1;
  }

  console.warn('[course-history] ' + source.key + ' 超过 ' + MAX_PAGES + ' 页，贡献者统计可能不完整');
  return { records, contributions, ok: true, complete: false };
}

async function fetchChapterHistory(path) {
  const repo = SOURCE_REPOS.self;
  const params = new URLSearchParams({
    sha: repo.branch,
    path,
    per_page: String(CHAPTER_HISTORY_LIMIT),
    page: '1',
  });
  const url = 'https://api.github.com/repos/' + repo.owner + '/' + repo.repo
    + '/commits?' + params.toString();
  const response = await requestPage(url, 'self:' + path, 1);
  if (!response.ok) return null;
  return response.commits
    .slice(0, CHAPTER_HISTORY_LIMIT)
    .map((commit) => {
      const update = toUpdate(commit, []);
      if (!update) return null;
      return {
        sha: update.sha,
        date: update.date,
        author: update.author,
        ...(update.authorUrl ? { authorUrl: update.authorUrl } : {}),
        message: update.message,
        url: update.url,
      };
    })
    .filter(Boolean);
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

export function mergeUpdates(updates) {
  const merged = new Map();
  for (const update of updates) {
    const existing = merged.get(update.sha);
    if (!existing) {
      merged.set(update.sha, { ...update, sources: [...update.sources] });
    } else {
      existing.sources = [...new Set([...existing.sources, ...update.sources])];
    }
  }
  return [...merged.values()]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 12);
}

export function mergeContributors(contributions) {
  const byCommit = new Map();
  for (const contribution of contributions) {
    const identity = contribution.login
      ? 'login:' + contribution.login.toLowerCase()
      : 'name:' + contribution.name.trim().toLocaleLowerCase();
    const key = contribution.sha + ':' + identity;
    const existing = byCommit.get(key);
    if (!existing || (!existing.login && contribution.login)) byCommit.set(key, contribution);
  }

  const byContributor = new Map();
  for (const contribution of byCommit.values()) {
    const key = contribution.login
      ? 'login:' + contribution.login.toLowerCase()
      : 'name:' + contribution.name.trim().toLocaleLowerCase();
    const existing = byContributor.get(key);
    if (!existing) {
      byContributor.set(key, {
        key,
        name: contribution.name,
        login: contribution.login,
        avatarUrl: contribution.avatarUrl,
        profileUrl: contribution.profileUrl,
        commits: 1,
        lastDate: contribution.date,
      });
      continue;
    }

    existing.commits += 1;
    if (Date.parse(contribution.date) > Date.parse(existing.lastDate)) {
      existing.lastDate = contribution.date;
    }
    if (!existing.avatarUrl && contribution.avatarUrl) existing.avatarUrl = contribution.avatarUrl;
    if (!existing.profileUrl && contribution.profileUrl) existing.profileUrl = contribution.profileUrl;
  }

  return [...byContributor.values()].sort(
    (a, b) => b.commits - a.commits || Date.parse(b.lastDate) - Date.parse(a.lastDate),
  );
}

/** 将多个 Git 路径的结果合并，并明确标记部分失败，避免把不完整数据伪装成完整统计。 */
export function summarizeCourseHistory(results, manifestOk = true) {
  const successfulSources = results.filter((result) => result.ok).length;
  return {
    records: mergeUpdates(results.flatMap((result) => result.records)),
    contributors: mergeContributors(results.flatMap((result) => result.contributions)),
    contributorsIncomplete: !manifestOk || results.some((result) => !result.complete),
    unavailable: results.length === 0 || successfulSources === 0,
  };
}

/** 把同一课程的提交合并成一份记录；章节只作为记录上的标签，不另存逐章节清单。 */
export function mergeCourseRecords(baseUpdates, chapterEntries) {
  const merged = new Map();
  for (const update of baseUpdates) {
    merged.set(update.sha, {
      ...update,
      sources: [...update.sources],
      chapters: new Set(update.chapters ?? []),
    });
  }
  for (const { chapterId, records } of chapterEntries) {
    for (const record of records) {
      const existing = merged.get(record.sha);
      if (existing) {
        existing.chapters.add(chapterId);
      } else {
        merged.set(record.sha, {
          ...record,
          sources: ['课程内容'],
          chapters: new Set([chapterId]),
        });
      }
    }
  }
  return [...merged.values()]
    .map(({ chapters, ...update }) => (
      chapters.size > 0 ? { ...update, chapters: [...chapters].sort() } : update
    ))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** 课程内容指纹：只读本仓库能读到的东西（课程源码 + 该课附件清单），不碰网络。
 *  内容没变 → 指纹不变 → 直接复用上次结果；改了哪门课就只重跑哪门课。 */
export function fingerprintOf(files, attachmentText = '') {
  const hash = createHash('sha256');
  const sorted = [...files].sort((left, right) => (
    left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0
  ));
  for (const [path, text] of sorted) {
    hash.update(path);
    hash.update('\0');
    hash.update(text);
    hash.update('\0');
  }
  hash.update('\u0001');
  hash.update(attachmentText);
  return hash.digest('hex').slice(0, 16);
}

function walkSourceFiles(relativePath, files = []) {
  const absolute = join(ROOT, '..', relativePath);
  if (!existsSync(absolute)) return files;
  if (statSync(absolute).isFile()) {
    files.push([relativePath, readFileSync(absolute, 'utf8')]);
    return files;
  }
  for (const name of readdirSync(absolute).sort()) {
    if (name.startsWith('.')) continue;
    walkSourceFiles(relativePath + '/' + name, files);
  }
  return files;
}

function attachmentManifestFile(course) {
  return join(ROOT, '..', 'public', 'attachments', course.semester + '__' + course.name + '.json');
}

/** 一门课参与指纹计算的输入：它引用的内容路径 + 该课附件清单原文。 */
export function courseFingerprintInputs(course) {
  const files = [];
  for (const contentPath of getContentPaths(course.base)) walkSourceFiles(contentPath, files);
  const manifestFile = attachmentManifestFile(course);
  return {
    files,
    attachmentText: existsSync(manifestFile) ? readFileSync(manifestFile, 'utf8') : '',
  };
}

export function courseFingerprint(course) {
  const { files, attachmentText } = courseFingerprintInputs(course);
  return fingerprintOf(files, attachmentText);
}

/** 单门课是否可以直接复用上次的结果。
 *  指纹一致、上次不是「取不到」、带 token 时也不允许留着不完整的贡献者统计。 */
export function canReuseCourseEntry(entry, fingerprint, options) {
  const { hasToken = false } = options ?? {};
  if (!entry || typeof entry !== 'object') return false;
  if (!fingerprint || entry.fingerprint !== fingerprint) return false;
  if (entry.unavailable) return false;
  if (hasToken && entry.contributorsIncomplete) return false;
  return true;
}

/** `--course=/mv,/os` 限定本次重跑的课程；不传则按指纹自动判定。 */
function parseCourseSelection(argv) {
  const arg = argv.find((item) => item.startsWith('--course='));
  if (!arg) return null;
  const bases = arg
    .slice('--course='.length)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => (item.startsWith('/') ? item : '/' + item));
  return bases.length > 0 ? new Set(bases) : null;
}

function upstreamRefreshMs() {
  const raw = process.env.COURSE_HISTORY_MAX_AGE_HOURS;
  if (raw === undefined || raw.trim() === '') {
    return DEFAULT_UPSTREAM_REFRESH_HOURS * 60 * 60 * 1000;
  }
  const hours = Number(raw);
  if (!Number.isFinite(hours) || hours < 0) {
    console.warn(
      '[course-history] COURSE_HISTORY_MAX_AGE_HOURS 无效，回退到默认 '
        + DEFAULT_UPSTREAM_REFRESH_HOURS + ' 小时',
    );
    return DEFAULT_UPSTREAM_REFRESH_HOURS * 60 * 60 * 1000;
  }
  return hours * 60 * 60 * 1000;
}

function readCachedManifest() {
  if (!existsSync(OUTPUT_FILE)) return null;
  try {
    return JSON.parse(readFileSync(OUTPUT_FILE, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const hasToken = Boolean(process.env.GITHUB_TOKEN || process.env.GH_TOKEN);
  const force = process.argv.includes('--force');
  const selection = parseCourseSelection(process.argv);
  const courses = readCourses();
  const cached = force ? null : readCachedManifest();
  const cachedUsable = cached && cached.version === HISTORY_SCHEMA_VERSION;
  if (cached && !cachedUsable) {
    console.log(
      '[course-history] 缓存结构版本过旧（' + cached.version + ' → '
        + HISTORY_SCHEMA_VERSION + '），本次整份重建',
    );
  }

  // 上游仓库的提交历史会自己往前走，本地内容没变也可能有新记录：
  // 超过这个窗口就整份重建一次，平时只按指纹增量。
  const refreshedAt = cachedUsable ? Date.parse(cached.fullRefreshAt ?? cached.generatedAt) : NaN;
  const upstreamStale = !Number.isFinite(refreshedAt) || Date.now() - refreshedAt >= upstreamRefreshMs();

  // 指纹只算本地文件，不消耗 API。
  const fingerprints = new Map(courses.map((course) => [course.base, courseFingerprint(course)]));

  const pending = [];
  const reused = new Map();
  for (const course of courses) {
    const entry = cachedUsable ? cached.courses?.[course.base] : undefined;
    if (selection) {
      // 显式点名时只跑这些课，其余原样保留（没有缓存条目的才补跑）。
      if (selection.has(course.base) || !entry) pending.push(course);
      else reused.set(course.base, entry);
      continue;
    }
    if (!force && !upstreamStale
      && canReuseCourseEntry(entry, fingerprints.get(course.base), { hasToken })) {
      reused.set(course.base, entry);
      continue;
    }
    pending.push(course);
  }

  if (pending.length === 0) {
    console.log(
      '[course-history] ' + courses.length + ' 门课程的内容都没有变化，复用已有数据，未调用 GitHub API；'
        + '需要强制刷新请运行 npm run course-history -- --force',
    );
    return;
  }

  console.log(
    '[course-history] 本次重建 ' + pending.length + '/' + courses.length + ' 门课程：'
      + pending.map((course) => course.base).join(', ')
      + (reused.size > 0 ? '（其余 ' + reused.size + ' 门复用上次结果）' : ''),
  );
  if (!hasToken) {
    console.warn('[course-history] 未设置 GITHUB_TOKEN，使用 GitHub 匿名 API（每小时 60 次，课程较多时可能只生成部分数据）；完整数据可配置只读 token，CI 会自动注入');
  }

  const courseSources = new Map();
  const sourceMap = new Map();

  function addSource(repoKey, path, label, courseKeys) {
    const key = repoKey + ':' + path;
    let source = sourceMap.get(key);
    if (!source) {
      source = { key, repoKey, path, labels: new Set(), courseKeys: new Set() };
      sourceMap.set(key, source);
    }
    source.labels.add(label);
    for (const courseKey of courseKeys) source.courseKeys.add(courseKey);
  }

  for (const course of pending) {
    const courseKey = course.base;
    const sourceKeys = [];
    for (const path of getContentPaths(course.base)) {
      const key = 'self:' + path;
      sourceKeys.push(key);
      addSource('self', path, '课程内容', [courseKey]);
    }

    const attachment = readAttachmentSources(course);
    for (const source of attachment.sources) {
      const key = source.repoKey + ':' + source.path;
      sourceKeys.push(key);
      const label = source.repoKey === 'self'
        ? '本站附件'
        : '附件 · ' + SOURCE_REPOS[source.repoKey].owner;
      addSource(source.repoKey, source.path, label, [courseKey]);
    }

    courseSources.set(courseKey, {
      course,
      sourceKeys: [...new Set(sourceKeys)],
      manifestOk: attachment.ok,
    });
  }

  const sources = [...sourceMap.values()];
  console.log('[course-history] 需要请求 ' + sources.length + ' 个 Git 路径');
  const fetched = await mapLimit(sources, CONCURRENCY, fetchSourceHistory);
  const sourceResults = new Map(sources.map((source, index) => [source.key, fetched[index]]));

  // 章节级更新时间也只查这次要重建的课程。
  const chapterSources = collectChapterSourcePaths();
  const chapterPaths = [...new Set(
    [...courseSources.keys()].flatMap((courseKey) => Object.values(chapterSources[courseKey] ?? {})),
  )].sort();
  console.log('[course-history] 需要请求 ' + chapterPaths.length + ' 个章节源码文件');
  const chapterFetched = await mapLimit(chapterPaths, CONCURRENCY, fetchChapterHistory);
  const chapterUpdates = new Map(chapterPaths.map((path, index) => [path, chapterFetched[index]]));

  const outputCourses = {};
  let retryCount = 0;
  for (const course of courses) {
    const kept = reused.get(course.base);
    if (kept) {
      outputCourses[course.base] = kept;
      continue;
    }

    const entry = courseSources.get(course.base);
    const results = entry.sourceKeys.map((key) => sourceResults.get(key)).filter(Boolean);
    const summary = summarizeCourseHistory(results, entry.manifestOk);
    const chapterEntries = [];
    let chapterUnavailable = false;
    for (const [chapterId, path] of Object.entries(chapterSources[course.base] ?? {})) {
      const records = chapterUpdates.get(path);
      // null 表示这次没取到（额度耗尽 / 报错），与「这条路径没有提交」不同
      if (records === null) {
        chapterUnavailable = true;
        continue;
      }
      if (records && records.length > 0) chapterEntries.push({ chapterId, records });
    }

    // 没拿全的课程（额度耗尽 / 上游报错）不写指纹，下一次构建会自动重试它。
    const incomplete = summary.unavailable || summary.contributorsIncomplete || chapterUnavailable;
    if (incomplete) retryCount += 1;
    outputCourses[course.base] = {
      id: entry.course.id,
      name: entry.course.name,
      ...summary,
      records: mergeCourseRecords(summary.records, chapterEntries),
      ...(incomplete ? {} : { fingerprint: fingerprints.get(course.base) }),
    };
  }

  const all = Object.values(outputCourses);
  const availableCount = all.filter((entry) => !entry.unavailable).length;
  const contributorCount = all.reduce((sum, entry) => sum + entry.contributors.length, 0);

  const manifest = {
    version: HISTORY_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    // 整份重建的时间；增量运行沿用上次的值，用来判断什么时候该重收上游的新提交
    fullRefreshAt: pending.length === courses.length
      ? new Date().toISOString()
      : (cachedUsable && cached.fullRefreshAt) || new Date().toISOString(),
    source: 'GitHub commit history (build-time)',
    anonymous: !hasToken,
    courses: outputCourses,
  };

  mkdirSync(dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(
    '[course-history] 已生成 ' + OUTPUT_FILE
      + '；可用课程 ' + availableCount + '/' + courses.length
      + '；贡献者条目合计 ' + contributorCount
      + '；本次重建 ' + pending.length + ' 门'
      + (retryCount > 0 ? '（其中 ' + retryCount + ' 门没拿全，下次构建会重试）' : ''),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error('[course-history] 构建失败：' + error.stack);
    process.exitCode = 1;
  });
}
