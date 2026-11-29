/** Supabase 连接配置：只使用 Publishable Key（前端可见），绝不放入 Service Role Key。
 *
 * 取值优先运行期注入：部署时由 CI 把仓库 Variables 写进 index.html 的
 * `window.__HFUT_CONFIG__`（见 .github/scripts/write-runtime-config.mjs）。
 * 构建期 env 只作本地 dev / 旧产物的回退——fork PR 触发的构建拿不到仓库 Variables，
 * 产物若依赖构建期 env，发布后账号入口会静默消失。 */

type RuntimeConfig = { supabaseUrl?: string; supabaseAnonKey?: string };

declare global {
  interface Window {
    __HFUT_CONFIG__?: RuntimeConfig;
  }
}

const runtime = typeof window === 'undefined' ? undefined : window.__HFUT_CONFIG__;

/** 运行期值非空即用；否则退回构建期 env（本地 .env）。 */
const pick = (runtimeValue: string | undefined, buildValue: string | undefined) =>
  (runtimeValue ?? '').trim() || (buildValue ?? '').trim();

const url = pick(runtime?.supabaseUrl, import.meta.env.VITE_SUPABASE_URL);
const anonKey = pick(runtime?.supabaseAnonKey, import.meta.env.VITE_SUPABASE_ANON_KEY);

export const SUPABASE_URL = url;
export const SUPABASE_ANON_KEY = anonKey;

/** 未配置时，站点保持纯本地游客模式，账号入口不渲染。 */
export const syncEnabled = Boolean(url && anonKey);
