#!/usr/bin/env node
/* 计算本次部署要产出的 PR 预览清单。
 *
 * 预览只跟「开着的 PR」走：PR 打开/更新时由 Preview PR (build → publish) 重建并回贴链接。
 * 不再收录「领先 main 且近期推送」的普通分支——没有 PR 的分支不占部署产物，
 * 主站也只随发版 PR（Release）推进。
 *
 * 同仓库 PR 用 origin/<head 分支>；fork PR 用 base 仓库的 refs/pull/<n>/head，
 * 构建时再合当前 main（GitHub 的 merge ref 不随 main 修复更新）。
 *
 * 产物：$RUNNER_TEMP/preview-targets.json + GITHUB_OUTPUT 的 count / file。
 * 每项 { slug, ref, branch, label, pr, sha, date, ahead, fork?, merge? }：slug 是 URL 段。 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const MAIN = 'origin/main';
const max = Number(process.env.PREVIEW_MAX ?? 8);

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

/* 开着的 PR：本仓库分支按分支名取，fork 的 head 分支用 refs/pull/<n>/head */
let prs = [];
try {
  prs = JSON.parse(
    execFileSync('gh', ['pr', 'list', '--state', 'open', '--limit', '200', '--json', 'number,headRefName,isCrossRepository'], {
      encoding: 'utf8',
    }),
  );
} catch (err) {
  console.warn(`[preview-targets] 读取 PR 列表失败，本次不产出预览：${err.message.split('\n')[0]}`);
}

const candidates = [];
for (const pr of prs) {
  // release-please 的版本 PR 只有版本号与 CHANGELOG，预览没有意义（与 build 工作流一致）
  if ((pr.headRefName ?? '').startsWith('release-please--')) continue;
  const branch = pr.headRefName ?? `pr-${pr.number}`;
  const ref = pr.isCrossRepository ? `origin/pr-${pr.number}` : `origin/${branch}`;
  const source = pr.isCrossRepository ? `refs/pull/${pr.number}/head` : `refs/heads/${branch}`;
  try {
    execFileSync('git', ['fetch', '--no-tags', '--quiet', 'origin', `+${source}:refs/remotes/${ref}`], {
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    const sha = git('rev-parse', '--short', ref);
    const date = Number(git('log', '-1', '--format=%ct', ref));
    // 已合并 / 与 main 无差异的 PR 没必要占位
    const ahead = Number(git('rev-list', '--count', `${MAIN}..${ref}`));
    if (!ahead) continue;
    candidates.push({
      branch,
      date,
      sha,
      pr: pr.number,
      ahead,
      ref,
      // fork 的提交不在 main 历史里，构建时先合当前 main
      fork: pr.isCrossRepository,
      merge: pr.isCrossRepository,
      // 有 PR 的分支统一用 pr-<编号>：PR 评论里回贴的链接才能稳定对上
      slugBase: `pr-${pr.number}`,
    });
  } catch (err) {
    console.warn(`[preview-targets] 取不到 PR #${pr.number} 的 head（分支可能已删除）：${err.message.split('\n')[0]}`);
  }
}

candidates.sort((a, b) => b.date - a.date);
const picked = candidates.slice(0, max);
if (candidates.length > picked.length) {
  console.warn(`[preview-targets] ${candidates.length} 个 PR 符合条件，按最近提交只保留 ${picked.length} 个（PREVIEW_MAX）`);
}

const used = new Set();
const targets = picked.map((c) => {
  let slug = c.slugBase;
  for (let i = 2; used.has(slug); i++) slug = `${c.slugBase}-${i}`;
  used.add(slug);
  return {
    slug,
    ref: c.ref,
    branch: c.branch,
    label: `#${c.pr} · ${c.branch}${c.fork ? '（fork）' : ''}`,
    pr: c.pr,
    sha: c.sha,
    date: c.date,
    ahead: c.ahead,
    ...(c.fork ? { fork: true } : {}),
    ...(c.merge ? { merge: true } : {}),
  };
});

const file = join(process.env.RUNNER_TEMP ?? tmpdir(), 'preview-targets.json');
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(targets, null, 2));
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `count=${targets.length}\n`);
  appendFileSync(process.env.GITHUB_OUTPUT, `file=${file}\n`);
}
console.log(`[preview-targets] 预览 ${targets.length} 个 PR：${targets.map((t) => t.branch).join(', ') || '（无）'}`);
