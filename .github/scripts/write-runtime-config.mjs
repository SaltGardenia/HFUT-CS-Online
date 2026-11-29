#!/usr/bin/env node
/* 把 Supabase 连接配置写进站点 index.html 的占位脚本（window.__HFUT_CONFIG__）。
 *
 * 为什么在部署时注入：fork PR 触发的 pull_request 工作流拿不到仓库 Variables
 * （GitHub 与 Secrets 同样处理），构建期 env 变成空串并覆盖被跟踪的 .env，
 * 产物会静默丢掉账号入口；而这份产物会被 Preview PR (publish) 整站发布。
 * 改成运行期注入后，构建产物与 env 解耦，主站配置只由可信上下文决定。
 *
 * 用法：node write-runtime-config.mjs <站点目录> [更多站点目录…]
 * 没有 index.html 或没有占位的目录（例如回滚到旧 tag）只告警跳过：
 * 旧产物本来就在构建期读 env，可信上下文里照常能拿到配置。 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PLACEHOLDER = /window\.__HFUT_CONFIG__=\{[^}]*\};/;
const dirs = process.argv.slice(2);
if (!dirs.length) {
  console.error('用法: write-runtime-config.mjs <站点目录> [更多站点目录…]');
  process.exit(1);
}

const url = (process.env.VITE_SUPABASE_URL ?? '').trim();
const anonKey = (process.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

/* 官方主站不接受「缺配置也照发」：仓库变量缺失时宁可失败，也不让账号入口悄悄消失。
 * 发布作业（Preview PR publish）不经过 deploy-site 的构建前检查，这里是可信路径唯一的一道闸。
 * fork 复用这套工作流时只告警——没配 Variables 的仓库不该完全发不出去。 */
const OFFICIAL_REPO = 'saltgardenia/hfut-cs-online';
if (!url || !anonKey) {
  const detail = 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 为空，站点会退回纯本地游客模式';
  if ((process.env.GITHUB_REPOSITORY ?? '').toLowerCase() === OFFICIAL_REPO) {
    console.error(`::error::${detail}，停止发布以保留现有站点`);
    process.exit(1);
  }
  console.warn(`::warning::${detail}`);
}
const payload = JSON.stringify({ supabaseUrl: url, supabaseAnonKey: anonKey }).replace(/</g, '\\u003c');
const inline = `window.__HFUT_CONFIG__=${payload};`;

let injected = 0;
for (const dir of dirs) {
  const file = join(dir, 'index.html');
  if (!existsSync(file)) {
    console.warn(`[runtime-config] 跳过 ${dir}：没有 index.html`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  if (!PLACEHOLDER.test(html)) {
    console.warn(`[runtime-config] 跳过 ${dir}：index.html 没有 __HFUT_CONFIG__ 占位（旧版本产物）`);
    continue;
  }
  writeFileSync(file, html.replace(PLACEHOLDER, inline));
  injected += 1;
  console.log(`[runtime-config] ${dir}：已写入`);
}
console.log(`[runtime-config] 共写入 ${injected}/${dirs.length} 个站点`);
