/** 云端读写适配层：SyncManager 只依赖这个接口，测试可换成内存实现。 */
import type {
  PushPayload,
  RemoteFavoriteRow,
  RemoteProgressRow,
  RemoteQMarkRow,
  RemoteQuizRow,
  RemoteReadingRow,
  RemoteRecentRow,
  SyncUser,
} from './types';
import type { AccountProfile, SecurityQuestion, SecuritySetup, VerifyResult } from './account-types';
import { getSupabase } from './client';

export interface PullResult {
  progress: RemoteProgressRow[];
  favorites: RemoteFavoriteRow[];
  recent: RemoteRecentRow[];
  reading: RemoteReadingRow[];
  qmarks: RemoteQMarkRow[];
  quiz: RemoteQuizRow[];
}

export type OptionalSyncAvailability = { reading: boolean | null; qmarks: boolean | null; quiz: boolean | null };

export interface SyncBackend {
  getAvailability?(): OptionalSyncAvailability;
  getSession(): Promise<SyncUser | null>;
  onAuthChange(cb: (event: string, user: SyncUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string): Promise<{ needsConfirm: boolean }>;
  signOut(): Promise<void>;
  pull(): Promise<PullResult>;
  push(payload: PushPayload): Promise<void>;

  /* ---------------------------------------------------------- 账号管理
   * 老库没执行 schema.sql 末段时，密保相关调用抛 SECURITY_UNSUPPORTED，
   * 调用方据此降级（不带密保注册 / 找回页提示），其余同步不受影响。 */

  /** 写入或整组覆盖本人密保 */
  saveSecurity(setup: SecuritySetup): Promise<void>;
  /** 登录前取密保问题 */
  getSecurityQuestion(email: string): Promise<SecurityQuestion>;
  /** 校验密保答案，成功拿到一次性重置令牌 */
  verifySecurityAnswer(email: string, answerHash: string): Promise<VerifyResult>;
  /** 用令牌改密码（Edge Function reset-password），成功后令牌作废 */
  resetPasswordWithToken(token: string, password: string): Promise<{ ok: boolean; reason?: string }>;
  /** 本人资料（昵称） */
  getProfile(): Promise<AccountProfile | null>;
  updateDisplayName(name: string): Promise<void>;
  /** 已登录状态下改密码 */
  changePassword(password: string): Promise<void>;
  /** 注销：删除 auth.users 里的自己，学习数据随级联清理 */
  deleteAccount(): Promise<void>;
}

function toUser(u: { id: string; email?: string | null; created_at?: string } | null | undefined): SyncUser | null {
  return u ? { id: u.id, email: u.email ?? null, createdAt: u.created_at } : null;
}

function ensure(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

/** 云端还没执行新版 schema（缺 user_reading / user_qmarks / user_quiz_cards 表或对应函数） */
function isMissingOptionalTable(err: { code?: string }): boolean {
  return (
    err.code === 'PGRST202' ||
    err.code === 'PGRST205' ||
    err.code === '42883' ||
    err.code === '42P01'
  );
}

/** 老库缺密保表/函数：message 固定，便于调用方用字符串比对降级 */
function unsupported(): Error {
  return new Error('SECURITY_UNSUPPORTED');
}

/** PostgREST 有单次返回上限，稳定排序后分页，避免大量记录被静默截断。 */
async function pullPages<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code?: string; message: string } | null }>) {
  const data: T[] = [];
  const size = 500;
  for (let from = 0; ; from += size) {
    const page = await fetchPage(from, from + size - 1);
    if (page.error) return { data: null, error: page.error };
    const rows = page.data ?? [];
    data.push(...rows);
    if (rows.length < size) return { data, error: null };
  }
}

export function createSupabaseBackend(): SyncBackend {
  /** 探测结果：新表/新函数是否可用。不可用时阅读进度与题目两本账只留本机，其余同步照常 */
  let readingAvailable: boolean | null = null;
  let qmarksAvailable: boolean | null = null;
  let quizAvailable: boolean | null = null;

  return {
    getAvailability: () => ({ reading: readingAvailable, qmarks: qmarksAvailable, quiz: quizAvailable }),
    async getSession() {
      const supabase = await getSupabase();
      const { data, error } = await supabase.auth.getSession();
      ensure(error);
      return toUser(data.session?.user);
    },

    onAuthChange(cb) {
      let unsub: (() => void) | null = null;
      void getSupabase().then((supabase) => {
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
          cb(event, toUser(session?.user));
        });
        unsub = () => data.subscription.unsubscribe();
      });
      return () => unsub?.();
    },

    async signIn(email, password) {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      ensure(error);
    },

    async signUp(email, password) {
      const supabase = await getSupabase();
      const base = import.meta.env.BASE_URL || '/';
      const redirectTo = new URL(base, window.location.origin).toString();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo },
      });
      ensure(error);
      // 开启「确认邮箱」时不会直接返回会话
      return { needsConfirm: !data.session };
    },

    async signOut() {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.signOut();
      ensure(error);
    },

    async pull() {
      const supabase = await getSupabase();
      const [progress, favorites, recent, reading, qmarks, quiz] = await Promise.all([
        pullPages<RemoteProgressRow>((from, to) => supabase.from('user_progress').select('course,question_id,result,updated_at').order('course').order('question_id').range(from, to)),
        pullPages<RemoteFavoriteRow>((from, to) => supabase.from('user_favorites').select('course,favorited,updated_at').order('course').range(from, to)),
        pullPages<RemoteRecentRow>((from, to) => supabase.from('user_recent').select('course,viewed_at').order('course').range(from, to)),
        readingAvailable === false ? null :
          pullPages<RemoteReadingRow>((from, to) => supabase.from('user_reading').select('course,page,scroll_y,percent,section,updated_at').order('course').order('page').range(from, to)),
        qmarksAvailable === false ? null :
          pullPages<RemoteQMarkRow>((from, to) => supabase.from('user_qmarks').select('course,question_id,kind,marked,updated_at').order('course').order('question_id').order('kind').range(from, to)),
        quizAvailable === false ? null :
          pullPages<RemoteQuizRow>((from, to) => supabase.from('user_quiz_cards').select('course,question_id,st,streak,fails,ivl,due,rv,updated_at').order('course').order('question_id').range(from, to)),
      ]);
      ensure(progress.error);
      ensure(favorites.error);
      ensure(recent.error);
      // 仅缺表才降级；网络或权限错误必须显示同步失败，且允许重试。
      for (const result of [reading, qmarks, quiz]) {
        if (result?.error && !isMissingOptionalTable(result.error)) ensure(result.error);
      }
      if (reading) readingAvailable = !reading.error;
      if (qmarks) qmarksAvailable = !qmarks.error;
      if (quiz) quizAvailable = !quiz.error;
      return {
        progress: (progress.data ?? []) as RemoteProgressRow[],
        favorites: (favorites.data ?? []) as RemoteFavoriteRow[],
        recent: (recent.data ?? []) as RemoteRecentRow[],
        reading: (reading?.data ?? []) as RemoteReadingRow[],
        qmarks: (qmarks?.data ?? []) as RemoteQMarkRow[],
        quiz: (quiz?.data ?? []) as RemoteQuizRow[],
      };
    },

    async push(payload) {
      const supabase = await getSupabase();
      const { error } = await supabase.rpc('sync_push', {
        p_progress: payload.progress,
        p_favorites: payload.favorites,
        p_recent: payload.recent,
      });
      ensure(error);

      // 阅读进度单独走一个 RPC：老库没有这个函数时静默跳过，不拖垮其它数据
      if (payload.reading.length > 0 && readingAvailable !== false) {
        const { error: readingError } = await supabase.rpc('sync_push_reading', {
          p_reading: payload.reading,
        });
        if (!readingError) readingAvailable = true;
        else if (isMissingOptionalTable(readingError)) readingAvailable = false;
        else ensure(readingError);
      }

      // 题目两本账（收藏本/错题本）同阅读进度的降级策略
      if (payload.qmarks.length > 0 && qmarksAvailable !== false) {
        const { error: qmarksError } = await supabase.rpc('sync_push_qmarks', {
          p_qmarks: payload.qmarks,
        });
        if (!qmarksError) qmarksAvailable = true;
        else if (isMissingOptionalTable(qmarksError)) qmarksAvailable = false;
        else ensure(qmarksError);
      }

      // 学习通题库背题账：同款降级（老库没跑新 SQL 时仅本机保留）
      if (payload.quiz.length > 0 && quizAvailable !== false) {
        const { error: quizError } = await supabase.rpc('sync_push_quiz', {
          p_quiz: payload.quiz,
        });
        if (!quizError) quizAvailable = true;
        else if (isMissingOptionalTable(quizError)) quizAvailable = false;
        else ensure(quizError);
      }
    },

    /* ------------------------------------------------------------ 账号 */

    async saveSecurity(setup) {
      const supabase = await getSupabase();
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) throw new Error('未登录');
      if (!setup.question.trim() || !setup.answerSalt || !setup.answerHash) throw new Error('密保信息不完整');
      const { error } = await supabase.from('user_security').upsert({
        user_id: uid,
        question: setup.question.trim(),
        answer_salt: setup.answerSalt,
        answer_hash: setup.answerHash,
        updated_at: new Date().toISOString(),
      });
      if (error) throw isMissingOptionalTable(error) ? unsupported() : new Error(error.message);
    },

    async getSecurityQuestion(email) {
      const supabase = await getSupabase();
      const { data, error } = await supabase.rpc('get_security_question', { p_email: email.trim().toLowerCase() });
      if (error) throw isMissingOptionalTable(error) ? unsupported() : new Error(error.message);
      const row = data as { exists?: boolean; question?: string | null; salt?: string | null; locked?: boolean } | null;
      return { exists: !!row?.exists, question: row?.question ?? null, salt: row?.salt ?? null, locked: !!row?.locked };
    },

    async verifySecurityAnswer(email, answerHash) {
      const supabase = await getSupabase();
      const { data, error } = await supabase.rpc('verify_security_answer', {
        p_email: email.trim().toLowerCase(),
        p_answer_hash: answerHash,
      });
      if (error) throw isMissingOptionalTable(error) ? unsupported() : new Error(error.message);
      const row = data as { ok?: boolean; token?: string; expires_at?: string; reason?: string; left?: number } | null;
      if (row?.ok && row.token) return { ok: true, token: row.token, expiresAt: row.expires_at ?? '' };
      return { ok: false, reason: (row?.reason as 'wrong') ?? 'invalid', left: row?.left };
    },

    async resetPasswordWithToken(token, password) {
      const supabase = await getSupabase();
      const { data, error } = await supabase.functions.invoke('reset-password', { body: { token, password } });
      if (error) {
        const status = (error as { context?: Response }).context?.status;
        if (status === 404) return { ok: false, reason: 'unsupported' };
        if (status === 429) return { ok: false, reason: 'rate_limited' };
        const body = (error as { context?: Response }).context;
        const payload = body ? await body.json().catch(() => null) : null;
        return { ok: false, reason: payload?.reason ?? 'invalid' };
      }
      return (data as { ok: boolean; reason?: string } | null) ?? { ok: false, reason: 'invalid' };
    },

    async getProfile() {
      const supabase = await getSupabase();
      const { data: session } = await supabase.auth.getSession();
      const uid = session.session?.user.id;
      if (!uid) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('id,display_name,created_at')
        .eq('id', uid)
        .maybeSingle();
      if (error) {
        if (isMissingOptionalTable(error)) return null;
        throw new Error(error.message);
      }
      return data ? { id: data.id, displayName: data.display_name ?? null, createdAt: data.created_at ?? null } : null;
    },

    async updateDisplayName(name) {
      const supabase = await getSupabase();
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) throw new Error('未登录');
      const { error } = await supabase.from('profiles').upsert({ id: uid, display_name: name.trim() });
      ensure(error);
    },

    async changePassword(password) {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.updateUser({ password });
      ensure(error);
    },

    async deleteAccount() {
      const supabase = await getSupabase();
      const { error } = await supabase.rpc('delete_my_account');
      ensure(error);
    },
  };
}
