-- ============================================================================
-- HFUT-CS-Online · Supabase 用户数据 schema
-- 在 Supabase Dashboard → SQL Editor 中整份执行（可重复执行，幂等）。
--
-- 数据模型
--   profiles        用户资料（注册时自动创建，display_name 默认取邮箱前缀）
--   user_progress   每题作答（course + question_id 唯一；result 为 null 表示清空墓碑）
--   user_favorites  课程收藏（按课程一行，favorited=false 为取消收藏墓碑）
--   user_recent     最近查看（按课程一行，取最大 viewed_at）
--   user_reading    阅读进度（按页面一行，记录滚动位置与百分比）
--   user_qmarks     题目收藏本/错题本/已掌握（course + question_id + kind 唯一；marked=false 为移出墓碑）
--   user_quiz_cards 学习通题库背题排期（course + question_id 唯一；卡片按 updated_at 取新）
--   site_visits     首页访问计数（按访客 + 会话 + 日期去重，匿名可上报、不可直接读写）
--
-- 安全
--   * 所有表启用 RLS，只允许 auth.uid() = user_id 的读写；
--   * 前端只使用 Publishable Key，Service Role Key 不要出现在任何前端环境变量里；
--   * sync_push 为 security invoker，函数内仍受 RLS 约束；
--   * site_visits 只通过 security definer 的 record_site_visit 写入与读取。}

-- ============================================================================

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 注册时自动建资料（邮箱前缀作为默认昵称）
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(coalesce(new.email, ''), '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- --------------------------------------------------------------- progress
create table if not exists public.user_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  question_id text not null,
  result text,
  updated_at timestamptz not null default now(),
  device_id text,
  primary key (user_id, course, question_id)
);

create index if not exists user_progress_user_idx on public.user_progress (user_id);

alter table public.user_progress enable row level security;

drop policy if exists "progress select own" on public.user_progress;
create policy "progress select own"
  on public.user_progress for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "progress insert own" on public.user_progress;
create policy "progress insert own"
  on public.user_progress for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "progress update own" on public.user_progress;
create policy "progress update own"
  on public.user_progress for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "progress delete own" on public.user_progress;
create policy "progress delete own"
  on public.user_progress for delete to authenticated
  using (auth.uid() = user_id);

-- -------------------------------------------------------------- favorites
create table if not exists public.user_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  favorited boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, course)
);

create index if not exists user_favorites_user_idx on public.user_favorites (user_id);

alter table public.user_favorites enable row level security;

drop policy if exists "favorites select own" on public.user_favorites;
create policy "favorites select own"
  on public.user_favorites for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "favorites insert own" on public.user_favorites;
create policy "favorites insert own"
  on public.user_favorites for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "favorites update own" on public.user_favorites;
create policy "favorites update own"
  on public.user_favorites for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "favorites delete own" on public.user_favorites;
create policy "favorites delete own"
  on public.user_favorites for delete to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------- recent
create table if not exists public.user_recent (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  viewed_at timestamptz not null default now(),
  primary key (user_id, course)
);

create index if not exists user_recent_user_idx on public.user_recent (user_id);

alter table public.user_recent enable row level security;

drop policy if exists "recent select own" on public.user_recent;
create policy "recent select own"
  on public.user_recent for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "recent insert own" on public.user_recent;
create policy "recent insert own"
  on public.user_recent for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "recent update own" on public.user_recent;
create policy "recent update own"
  on public.user_recent for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "recent delete own" on public.user_recent;
create policy "recent delete own"
  on public.user_recent for delete to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------- reading
create table if not exists public.user_reading (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  page text not null,
  scroll_y integer not null default 0,
  percent real not null default 0,
  section text,
  updated_at timestamptz not null default now(),
  device_id text,
  primary key (user_id, course, page)
);

create index if not exists user_reading_user_idx on public.user_reading (user_id);

alter table public.user_reading enable row level security;

drop policy if exists "reading select own" on public.user_reading;
create policy "reading select own"
  on public.user_reading for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "reading insert own" on public.user_reading;
create policy "reading insert own"
  on public.user_reading for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "reading update own" on public.user_reading;
create policy "reading update own"
  on public.user_reading for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "reading delete own" on public.user_reading;
create policy "reading delete own"
  on public.user_reading for delete to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------- qmarks
-- 每门课三本账：收藏本（kind='fav'）、错题本（kind='wrong'）与已掌握（kind='mastered'），一行一道题；
-- qid 与该课作答进度的 question_id 同一空间（net/phys 为 `${paperId}:${qid}`）。
create table if not exists public.user_qmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  question_id text not null,
  kind text not null,
  marked boolean not null default true,
  updated_at timestamptz not null default now(),
  device_id text,
  primary key (user_id, course, question_id, kind)
);

create index if not exists user_qmarks_user_idx on public.user_qmarks (user_id);

-- 已掌握（kind='mastered'）为后加入账本：把旧库上的 kind 白名单同步放宽。
-- 新建库没有该约束时本段为空操作（只清掉旧的 kind 白名单再按三本账重建）。
do $$
  declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.user_qmarks'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) like '%kind%'
  loop
    execute format('alter table public.user_qmarks drop constraint %I', c.conname);
  end loop;
  alter table public.user_qmarks
    add constraint user_qmarks_kind_check check (kind in ('fav', 'wrong', 'mastered'));
end;
$$;

alter table public.user_qmarks enable row level security;

drop policy if exists "qmarks select own" on public.user_qmarks;
create policy "qmarks select own"
  on public.user_qmarks for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "qmarks insert own" on public.user_qmarks;
create policy "qmarks insert own"
  on public.user_qmarks for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "qmarks update own" on public.user_qmarks;
create policy "qmarks update own"
  on public.user_qmarks for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "qmarks delete own" on public.user_qmarks;
create policy "qmarks delete own"
  on public.user_qmarks for delete to authenticated
  using (auth.uid() = user_id);

-- -------------------------------------------------------------- 访问统计
-- 每行 = 一个访客的一次会话（同一天内同一会话只记一次），用于首页「累计/今日访问量」。
-- 匿名访客不能直接读写本表，只能调用 record_site_visit() 上报并取回计数。
create table if not exists public.site_visits (
  visitor text not null,
  session text not null,
  visited_day date not null default ((now() at time zone 'Asia/Shanghai')::date),
  visited_at timestamptz not null default now(),
  primary key (visitor, session, visited_day)
);

create index if not exists site_visits_day_idx on public.site_visits (visited_day);

alter table public.site_visits enable row level security;

-- 只允许 security definer 函数访问；service_role 仍可在 Dashboard/后台查询。
revoke all on public.site_visits from public, anon, authenticated;

-- 上报一次访问并返回累计/今日计数。非法标识不写入，只返回当前计数。
create or replace function public.record_site_visit(
  p_visitor text default null,
  p_session text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (now() at time zone 'Asia/Shanghai')::date;
  v_total bigint;
  v_today bigint;
begin
  if p_visitor ~ '^[A-Za-z0-9_-]{8,64}$' and p_session ~ '^[A-Za-z0-9_-]{8,64}$' then
    insert into public.site_visits (visitor, session, visited_day)
    values (p_visitor, p_session, v_day)
    on conflict (visitor, session, visited_day) do nothing;
  end if;

  select count(*) into v_total from public.site_visits;
  select count(*) into v_today from public.site_visits where visited_day = v_day;

  return jsonb_build_object('total', v_total, 'today', v_today);
end;
$$;

-- --------------------------------------------------------------- 批量同步
-- 一次请求上传全部脏数据。冲突规则：updated_at 更新者胜；同一毫秒时保留云端。
-- 函数以调用者身份执行（security invoker），越权写会被 RLS 拒绝。
create or replace function public.sync_push(
  p_progress jsonb default '[]'::jsonb,
  p_favorites jsonb default '[]'::jsonb,
  p_recent jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.user_progress (user_id, course, question_id, result, updated_at, device_id)
  select
    v_uid,
    x.course,
    x.question_id,
    x.result,
    coalesce(x.updated_at, now()),
    x.device_id
  from jsonb_to_recordset(coalesce(p_progress, '[]'::jsonb)) as x(
    course text,
    question_id text,
    result text,
    updated_at timestamptz,
    device_id text
  )
  where x.course is not null and x.question_id is not null
  on conflict (user_id, course, question_id) do update
    set result = excluded.result,
        updated_at = excluded.updated_at,
        device_id = excluded.device_id
    where excluded.updated_at > user_progress.updated_at;

  insert into public.user_favorites (user_id, course, favorited, updated_at)
  select
    v_uid,
    x.course,
    x.favorited,
    coalesce(x.updated_at, now())
  from jsonb_to_recordset(coalesce(p_favorites, '[]'::jsonb)) as x(
    course text,
    favorited boolean,
    updated_at timestamptz
  )
  where x.course is not null and x.favorited is not null
  on conflict (user_id, course) do update
    set favorited = excluded.favorited,
        updated_at = excluded.updated_at
    where excluded.updated_at > user_favorites.updated_at;

  insert into public.user_recent (user_id, course, viewed_at)
  select
    v_uid,
    x.course,
    coalesce(x.viewed_at, now())
  from jsonb_to_recordset(coalesce(p_recent, '[]'::jsonb)) as x(
    course text,
    viewed_at timestamptz
  )
  where x.course is not null
  on conflict (user_id, course) do update
    set viewed_at = greatest(user_recent.viewed_at, excluded.viewed_at);
end;
$$;

-- --------------------------------------------------- 阅读进度批量上传
-- 单独一个函数：老库没执行这段时前端会静默跳过，其它数据同步不受影响。
create or replace function public.sync_push_reading(
  p_reading jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.user_reading (user_id, course, page, scroll_y, percent, section, updated_at, device_id)
  select
    v_uid,
    x.course,
    x.page,
    coalesce(x.scroll_y, 0),
    coalesce(x.percent, 0),
    x.section,
    coalesce(x.updated_at, now()),
    x.device_id
  from jsonb_to_recordset(coalesce(p_reading, '[]'::jsonb)) as x(
    course text,
    page text,
    scroll_y integer,
    percent real,
    section text,
    updated_at timestamptz,
    device_id text
  )
  where x.course is not null and x.page is not null
  on conflict (user_id, course, page) do update
    set scroll_y = excluded.scroll_y,
        percent = excluded.percent,
        section = excluded.section,
        updated_at = excluded.updated_at,
        device_id = excluded.device_id
    where excluded.updated_at > user_reading.updated_at;
end;
$$;

-- ------------------------------------------------- 题目两本账批量上传
-- 与 sync_push_reading 同款：老库没执行这段时前端会静默跳过，其它数据同步不受影响。
create or replace function public.sync_push_qmarks(
  p_qmarks jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.user_qmarks (user_id, course, question_id, kind, marked, updated_at, device_id)
  select
    v_uid,
    x.course,
    x.question_id,
    x.kind,
    coalesce(x.marked, true),
    coalesce(x.updated_at, now()),
    x.device_id
  from jsonb_to_recordset(coalesce(p_qmarks, '[]'::jsonb)) as x(
    course text,
    question_id text,
    kind text,
    marked boolean,
    updated_at timestamptz,
    device_id text
  )
  where x.course is not null and x.question_id is not null
    and x.kind in ('fav', 'wrong', 'mastered')
  on conflict (user_id, course, question_id, kind) do update
    set marked = excluded.marked,
        updated_at = excluded.updated_at,
        device_id = excluded.device_id
    where excluded.updated_at > user_qmarks.updated_at;
end;
$$;

-- ----------------------------------------------------------------- grants
-- 只授予登录用户；匿名访客不接触任何用户表。
grant select, insert, update, delete on public.user_progress to authenticated;
grant select, insert, update, delete on public.user_favorites to authenticated;
grant select, insert, update, delete on public.user_recent to authenticated;
grant select, insert, update, delete on public.user_reading to authenticated;
grant select, insert, update, delete on public.user_qmarks to authenticated;
grant select, insert, update on public.profiles to authenticated;

revoke all on public.user_progress from anon;
revoke all on public.user_favorites from anon;
revoke all on public.user_recent from anon;
revoke all on public.user_reading from anon;
revoke all on public.user_qmarks from anon;
revoke all on public.profiles from anon;

revoke all on function public.sync_push(jsonb, jsonb, jsonb) from public;
revoke all on function public.sync_push(jsonb, jsonb, jsonb) from anon;
grant execute on function public.sync_push(jsonb, jsonb, jsonb) to authenticated;

revoke all on function public.sync_push_reading(jsonb) from public;
revoke all on function public.sync_push_reading(jsonb) from anon;
grant execute on function public.sync_push_reading(jsonb) to authenticated;

revoke all on function public.sync_push_qmarks(jsonb) from public;
revoke all on function public.sync_push_qmarks(jsonb) from anon;
grant execute on function public.sync_push_qmarks(jsonb) to authenticated;

-- 访问统计：游客也要能上报，所以匿名角色可执行；表本身仍不开放直接访问。
revoke all on function public.record_site_visit(text, text) from public;
grant execute on function public.record_site_visit(text, text) to anon, authenticated;

-- 可选：实时订阅（跨设备即时刷新，当前前端按「回到前台拉取」处理，无需开启）
-- alter publication supabase_realtime add table public.user_progress;

-- ================================================================
-- 学习通题库 · 背题排期账（2026-11 追加；整段可重复执行）
-- 每张卡一行：艾宾浩斯调度状态 + 本地更新时间，跨设备按 updated_at 取新。
-- 老库没有这段时前端会自动跳过（只在本机保留），不影响其它数据同步。
-- ================================================================
create table if not exists public.user_quiz_cards (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  question_id text not null,
  st smallint not null default 0,
  streak smallint not null default 0,
  fails smallint not null default 0,
  ivl integer not null default 0,
  due bigint not null default 0,
  rv integer not null default 0,
  updated_at timestamptz not null default now(),
  device_id text,
  primary key (user_id, course, question_id)
);

create index if not exists user_quiz_cards_user_idx on public.user_quiz_cards (user_id);

alter table public.user_quiz_cards enable row level security;

drop policy if exists "quiz select own" on public.user_quiz_cards;
create policy "quiz select own"
  on public.user_quiz_cards for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "quiz insert own" on public.user_quiz_cards;
create policy "quiz insert own"
  on public.user_quiz_cards for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "quiz update own" on public.user_quiz_cards;
create policy "quiz update own"
  on public.user_quiz_cards for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "quiz delete own" on public.user_quiz_cards;
create policy "quiz delete own"
  on public.user_quiz_cards for delete to authenticated
  using (auth.uid() = user_id);

create or replace function public.sync_push_quiz(
  p_quiz jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.user_quiz_cards (user_id, course, question_id, st, streak, fails, ivl, due, rv, updated_at, device_id)
  select
    v_uid,
    x.course,
    x.question_id,
    coalesce(x.st, 0),
    coalesce(x.streak, 0),
    coalesce(x.fails, 0),
    coalesce(x.ivl, 0),
    coalesce(x.due, 0),
    coalesce(x.rv, 0),
    coalesce(x.updated_at, now()),
    x.device_id
  from jsonb_to_recordset(coalesce(p_quiz, '[]'::jsonb)) as x(
    course text,
    question_id text,
    st integer,
    streak integer,
    fails integer,
    ivl integer,
    due bigint,
    rv integer,
    updated_at timestamptz,
    device_id text
  )
  where x.course is not null and x.question_id is not null
  on conflict (user_id, course, question_id) do update
    set st = excluded.st,
        streak = excluded.streak,
        fails = excluded.fails,
        ivl = excluded.ivl,
        due = excluded.due,
        rv = excluded.rv,
        updated_at = excluded.updated_at,
        device_id = excluded.device_id
    where excluded.updated_at > user_quiz_cards.updated_at;
end;
$$;

grant select, insert, update, delete on public.user_quiz_cards to authenticated;
revoke all on public.user_quiz_cards from anon;

revoke all on function public.sync_push_quiz(jsonb) from public;
revoke all on function public.sync_push_quiz(jsonb) from anon;
grant execute on function public.sync_push_quiz(jsonb) to authenticated;
-- ================================================================
-- 账号密保 · 免邮箱找回密码（2026-12 追加；整段可重复执行）
--
-- 流程（全程不发邮件）：
--   注册    邮箱 + 密码 + 密保问题 + 答案 + 自建密语
--           → 前端算 PBKDF2 哈希，写入 user_security
--   找回 ①  输邮箱 → get_security_question()   返回问题与盐（不含哈希）
--   找回 ②  答案 + 密语 → 前端用同一盐复算哈希 → compare_security_answer()
--   找回 ③  答案正确 → 签发一次性令牌（10 分钟、单次）
--   找回 ④  令牌 + 新密码 → Edge Function reset-password 调 Admin 接口改密
--
-- 安全边界（务必理解）：前端源码公开，盐也会返回，但盐本身无法逆推答案。
-- 真正的防护是：① 答案 + 自建密语一起进 PBKDF2（答案空间被放大约 10^8 倍）；
-- ② 同一邮箱 1 小时 5 次限流（并发场景有行锁）；③ 哈希只在服务端比较。
-- 老库没有这段时前端整体降级：注册不带密保，找回页提示联系作者，登录同步照常。
-- ================================================================

-- ------------------------------------------------------------- 密保
-- 一行 = 一个账号。answer_salt 为 `pbkdf2:<iterations>:<hex>`，
-- answer 为规范化字符串（答案 + 密语，中间 U+0000）的 PBKDF2 十六进制串。
create table if not exists public.user_security (
  user_id uuid primary key references auth.users (id) on delete cascade,
  question text not null,
  answer_salt text not null,
  answer_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.user_security enable row level security;

-- 不给 delete：密保只能整组覆盖，不能单独删掉
drop policy if exists "security insert own" on public.user_security;
create policy "security insert own"
  on public.user_security for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "security update own" on public.user_security;
create policy "security update own"
  on public.user_security for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ------------------------------------------------- 写入密保（RPC）
-- 表格本身不给客户端任何权限（连 select 都没有），密保只能经此函数写入。
-- 必须是 security definer：表已对 authenticated 全撤权，invoker 会得到 42501。
-- 函数内部用 auth.uid() 决定写哪一行，越权无从谈起；且不回读、不返回任何数据。
create or replace function public.save_security(
  p_question text,
  p_salt text,
  p_hash text
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if coalesce(trim(p_question), '') = '' or coalesce(p_salt, '') = '' or coalesce(p_hash, '') = '' then
    raise exception 'invalid security' using errcode = '22023';
  end if;

  insert into public.user_security (user_id, question, answer_salt, answer_hash, updated_at)
  values (v_uid, trim(p_question), p_salt, p_hash, now())
  on conflict (user_id) do update
    set question = excluded.question,
        answer_salt = excluded.answer_salt,
        answer_hash = excluded.answer_hash,
        updated_at = excluded.updated_at;
end;
$$;

-- 表格对客户端完全关闭：读写只经上面的函数与 security definer 校验函数
revoke all on public.user_security from anon, authenticated;

-- --------------------------------------------------- 密保尝试限流
-- 按邮箱计数（找回发生在登录前，拿不到 uid），窗口 1 小时、上限 5 次。
-- 对 anon / authenticated 全部关闭，只经下面的函数读写。
create table if not exists public.security_attempts (
  email_key text primary key,
  window_start timestamptz not null default now(),
  attempt_count integer not null default 0
);

alter table public.security_attempts enable row level security;
revoke all on public.security_attempts from public, anon, authenticated;

-- ------------------------------------------------------- 重置令牌
-- 明文只在校验成功的返回里出现一次，库里只存 sha256。
create table if not exists public.reset_tokens (
  token_hash text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists reset_tokens_user_idx on public.reset_tokens (user_id);

alter table public.reset_tokens enable row level security;
revoke all on public.reset_tokens from public, anon, authenticated;

-- ------------------------------------------------- 取密保问题与盐
-- 登录前调用。返回问题与盐；不存在的邮箱 exists=false（与「没设密保」同形，避免枚举）。
create or replace function public.get_security_question(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_question text;
  v_salt text;
  v_count integer;
begin
  if v_email = '' then
    return jsonb_build_object('exists', false, 'question', null, 'salt', null, 'locked', false);
  end if;

  select u.question, u.answer_salt into v_question, v_salt
  from public.user_security u
  join auth.users au on au.id = u.user_id
  where lower(au.email) = v_email;

  select attempt_count into v_count
  from public.security_attempts
  where email_key = v_email and window_start > now() - interval '1 hour';

  return jsonb_build_object(
    'exists', v_question is not null,
    'question', v_question,
    'salt', v_salt,
    'locked', coalesce(v_count, 0) >= 5
  );
end;
$$;

-- 修订（2026-12）：下面几个函数依赖公共函数 auth.uid() 与 schema auth，
-- search_path 统一带上 public, auth，避免 definer 下找不到 auth.uid()。

-- --------------------------------------------- 校验答案，签发令牌
-- p_answer_hash 由前端用 get_security_question 返回的盐复算，云端只做等值比较。
-- 成功返回 {ok, token, expires_at}；失败 reason 为 wrong / locked / invalid。
create or replace function public.verify_security_answer(p_email text, p_answer_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_uid uuid;
  v_hash text;
  v_window timestamptz;
  v_count integer;
  v_token text;
  v_expires timestamptz := now() + interval '10 minutes';
begin
  if v_email = '' or coalesce(p_answer_hash, '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  insert into public.security_attempts (email_key, window_start, attempt_count)
  values (v_email, now(), 0)
  on conflict (email_key) do nothing;

  -- 行锁：并发请求排队读计数，不会一起穿过限流
  select window_start, attempt_count into v_window, v_count
  from public.security_attempts
  where email_key = v_email
  for update;

  if v_window <= now() - interval '1 hour' then
    update public.security_attempts set window_start = now(), attempt_count = 0 where email_key = v_email;
    v_count := 0;
  end if;

  if v_count >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  select u.user_id, u.answer_hash into v_uid, v_hash
  from public.user_security u
  join auth.users au on au.id = u.user_id
  where lower(au.email) = v_email;

  -- 账号不存在与答案错误同形、同样计数
  if v_uid is null or v_hash is distinct from p_answer_hash then
    update public.security_attempts set attempt_count = attempt_count + 1 where email_key = v_email;
    return jsonb_build_object('ok', false, 'reason', 'wrong', 'left', greatest(4 - v_count, 0));
  end if;

  update public.security_attempts set attempt_count = 0, window_start = now() where email_key = v_email;

  -- 清掉该账号过期令牌，再签发新的
  delete from public.reset_tokens where user_id = v_uid and expires_at < now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.reset_tokens (token_hash, user_id, expires_at)
  values (encode(extensions.digest(v_token, 'sha256'), 'hex'), v_uid, v_expires);

  return jsonb_build_object('ok', true, 'token', v_token, 'expires_at', v_expires);
end;
$$;

-- --------------------------------------------- 用令牌换取重置机会
-- 单次、10 分钟。返回 {ok, user_id, email}，由 Edge Function 调 Auth Admin 改密。
-- 为什么不能在 SQL 里直接改：Auth Admin 只认 Service Role Key（实测 Publishable 被
-- 401 拒绝），auth.users 由 supabase_auth_admin 持有，security definer 也改不了。
create or replace function public.consume_reset_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_email text;
begin
  if coalesce(p_token, '') = '' then
    return jsonb_build_object('ok', false);
  end if;

  update public.reset_tokens
  set used_at = now()
  where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and used_at is null
    and expires_at > now()
  returning user_id into v_uid;

  if v_uid is null then
    return jsonb_build_object('ok', false);
  end if;

  -- 同一账号其余未用令牌一并作废
  delete from public.reset_tokens where user_id = v_uid and used_at is null;
  select email into v_email from auth.users where id = v_uid;
  return jsonb_build_object('ok', true, 'user_id', v_uid, 'email', v_email);
end;
$$;

-- ---------------------------------------------------- 注销账号
-- 删掉 auth.users 里的自己：profiles / user_* / user_security 全部级联清理。
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  delete from auth.users where id = v_uid;
end;
$$;

-- ----------------------------------------------------------------- grants
-- 注意：anon 也参与限流计数，但计数表本身不开放读写
revoke all on function public.save_security(text, text, text) from public;
revoke all on function public.save_security(text, text, text) from anon;
grant execute on function public.save_security(text, text, text) to authenticated;

revoke all on function public.get_security_question(text) from public;
grant execute on function public.get_security_question(text) to anon, authenticated;

revoke all on function public.verify_security_answer(text, text) from public;
grant execute on function public.verify_security_answer(text, text) to anon, authenticated;

revoke all on function public.consume_reset_token(text) from public;
revoke all on function public.consume_reset_token(text) from anon;
-- Edge Function 以 service_role 调本函数（改密码必须在服务端），其它角色不给
grant execute on function public.consume_reset_token(text) to authenticated, service_role;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
