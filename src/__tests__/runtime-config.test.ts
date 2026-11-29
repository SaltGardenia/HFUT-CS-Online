/**
 * 运行期 Supabase 配置：
 * 1) index.html 必须保留部署时注入用的占位脚本；
 * 2) window.__HFUT_CONFIG__ 非空时优先于构建期 env；
 * 3) 运行期缺值时回退构建期 env（本地 .env / 旧产物）。
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../index.html?raw';

const PLACEHOLDER = /window\.__HFUT_CONFIG__=\{[^}]*\};/;

const setRuntime = (config: { supabaseUrl?: string; supabaseAnonKey?: string } | undefined) => {
  if (config === undefined) delete window.__HFUT_CONFIG__;
  else window.__HFUT_CONFIG__ = config;
};

afterEach(() => {
  setRuntime(undefined);
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('运行期 Supabase 配置', () => {
  it('index.html 保留部署注入用的占位脚本', () => {
    expect(indexHtml).toMatch(PLACEHOLDER);
  });

  it('window.__HFUT_CONFIG__ 优先于构建期 env', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    setRuntime({ supabaseUrl: 'https://runtime.example', supabaseAnonKey: 'key' });

    const config = await import('../lib/sync/config');

    expect(config.SUPABASE_URL).toBe('https://runtime.example');
    expect(config.syncEnabled).toBe(true);
  });

  it('运行期配置为空时回退构建期 env', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://build.example');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'key');
    setRuntime({});

    const config = await import('../lib/sync/config');

    expect(config.SUPABASE_URL).toBe('https://build.example');
    expect(config.syncEnabled).toBe(true);
  });

  it('两处都没有配置时保持纯本地游客模式', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    setRuntime(undefined);

    const config = await import('../lib/sync/config');

    expect(config.SUPABASE_URL).toBe('');
    expect(config.syncEnabled).toBe(false);
  });
});
