/**
 * 密保重置密码：凭 reset_tokens 里的一次性令牌把密码改掉。
 *
 * 为什么不写在 SQL 里：Auth Admin 接口只认 Service Role Key（Publishable Key 会被 401），
 * 而 auth.users 由 supabase_auth_admin 角色持有，security definer 函数改不了。
 * 这里用 service_role 调 updateUserById，密钥只存在于函数环境，不进前端。
 *
 * 前端调用：supabase.functions.invoke('reset-password', { body: { token, password } })
 * 返回：{ ok: true } 或 { ok: false, reason: 'expired' | 'invalid' | 'rate_limited' }
 *
 * 部署：supabase functions deploy reset-password --project-ref <ref>
 * （SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 由 Supabase 自动注入，无需手动配置）
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

/** 内存级频率限制：同一函数实例内按 IP 计数，挡住连续爆破。
 *  真正的「同一邮箱 5 次/小时」在 verify_security_answer 里，这里只是拦裸调用。 */
const WINDOW_MS = 60_000;
const MAX_PER_IP = 10;
const hits = new Map<string, { start: number; count: number }>();
function overLimit(ip: string): boolean {
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now - cur.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  cur.count += 1;
  return cur.count > MAX_PER_IP;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, reason: 'invalid' }, 405);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (overLimit(ip)) return json({ ok: false, reason: 'rate_limited' }, 429);

  let token = '';
  let password = '';
  try {
    const body = await req.json();
    token = typeof body?.token === 'string' ? body.token : '';
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return json({ ok: false, reason: 'invalid' }, 400);
  }
  if (!token || password.length < 6 || password.length > 72) {
    return json({ ok: false, reason: 'invalid' }, 400);
  }

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  );

  // 令牌核销在 consume_reset_token 里完成（单次、10 分钟、限密保通过后才签发）
  const { data: consumed, error: consumeError } = await admin.rpc('consume_reset_token', { p_token: token });
  if (consumeError) {
    // 不把底层错误回给客户端：只记日志，响应统一为 invalid
    console.error('consume_reset_token failed', consumeError.message);
    return json({ ok: false, reason: 'invalid' }, 500);
  }
  if (!consumed?.ok || !consumed?.user_id) return json({ ok: false, reason: 'expired' }, 400);

  const { error: updateError } = await admin.auth.admin.updateUserById(consumed.user_id, { password });
  if (updateError) return json({ ok: false, reason: 'invalid' }, 500);

  return json({ ok: true });
});
