import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconArrowRight } from './icons';
import { latestCourseReading, readingChapterLabel } from '../lib/continueReading';
import { readReading } from '../lib/sync/local';
import { syncManager } from '../lib/sync';
import type { SyncState } from '../lib/sync';
import { currentAccuracy, readAccountStats, accountCourseSlug, scopedAccountStats, accountBookPath, accountBookCourses, type AccountBookKind } from '../lib/sync/accountStats';

const fmt = (n: number) => n.toLocaleString('zh-CN');
const statusLabel = { disabled: '未启用', guest: '未登录', syncing: '同步中…', synced: '已同步', offline: '离线', error: '同步失败' };
function syncTime(t: number | null) {
  return t ? new Date(t).toLocaleString('zh-CN', {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
    second: '2-digit', hour12: false,
  }) : '暂无同步记录';
}

/** 只在账户菜单打开时挂载，刷新本地快照，不轮询云端。 */
export default function AccountSyncPanel({ sync, onSignOut, onClose, onOpenSettings }: { sync: SyncState; onSignOut: () => void; onClose: () => void; onOpenSettings: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const slug = accountCourseSlug(pathname);
  const [book, setBook] = useState<AccountBookKind | null>(null);
  const [opening, setOpening] = useState(false);
  if (!sync.user) return null;
  const stats = readAccountStats(sync.user.id);
  const scoped = scopedAccountStats(stats, slug);
  const latestCourse = slug ? scoped : stats.latestReading;
  const latestPage = latestCourse?.latestReadingPage;
  const latest = latestPage && stats.available
    ? latestCourseReading(readReading(), '/' + latestPage.split('/')[1])
    : null;
  const resume = async () => {
    if (!latest || opening) return;
    setOpening(true);
    let path = latest.page;
    try {
      if (path.startsWith('/net/')) {
        const { resolveNetResumePath } = await import('../content/net/resumeReading');
        path = resolveNetResumePath(latest);
      }
    } catch {
      // 离线加载补充模式失败时仍可使用原路径恢复。
    }
    navigate(path, { state: { resumeReading: latest } });
    onClose();
  };
  const availability = syncManager.getAvailability();
  const partial = Object.values(availability).some(v => v === false);
  const pending = syncManager.getPendingCount();
  const status = sync.status === 'synced' && partial ? '部分数据仅本地' :
    sync.status === 'synced' && pending ? '等待上传' : statusLabel[sync.status];
  const accuracy = currentAccuracy(scoped);
  const quizCourse = !!slug?.startsWith('quiz/');
  const quizCount = scoped.quiz.reduce((sum, n) => sum + n, 0);
  const openBook = (kind: AccountBookKind, course: string) => {
    const path = accountBookPath(course, kind);
    if (!path) return;
    navigate(path);
    onClose();
  };
  const chooseBook = (kind: AccountBookKind) => {
    if (slug) { openBook(kind, slug); return; }
    const options = accountBookCourses(stats, kind);
    if (options.length === 1) { openBook(kind, options[0].slug); return; }
    setBook(prev => prev === kind ? null : kind);
  };
  const metrics = [
    { label: quizCourse ? '背题记录' : '答题记录', n: quizCourse ? quizCount : scoped.recorded },
    { label: quizCourse ? '已毕业卡片' : '阅读页面', n: quizCourse ? scoped.quiz[3] : scoped.reading },
    { label: '错题本', n: scoped.wrongMarks, kind: 'wrong' as const },
    { label: '收藏本', n: scoped.questionFavorites, kind: 'fav' as const },
  ];
  return <>
    <div className="account-menu-mail" title={sync.user.email ?? ''}>{sync.user.displayName || sync.user.email || '账号'}</div>
    {sync.user.displayName && sync.user.email && <div className="account-registration">{sync.user.email}</div>}
    {sync.user.createdAt && <div className="account-registration">注册于 {new Date(sync.user.createdAt).toLocaleDateString('zh-CN')}</div>}
    <div className="account-sync-line" role="status">
      <span className={'account-sync-state ' + (sync.status === 'synced' && (partial || pending) ? 'partial' : sync.status)}>
        <i />{status}
      </span>
      <span className="account-sync-time" title={sync.lastSyncedAt ? '最近成功同步：' + new Date(sync.lastSyncedAt).toLocaleString('zh-CN') : '暂无成功同步记录'}>{syncTime(sync.lastSyncedAt)}</span>
    </div>
    <div className="account-header-actions">
      <button type="button" className="account-menu-item account-sync-action" disabled={sync.status === 'syncing'} onClick={() => void syncManager.syncNow()}>
        <span>{sync.status === 'syncing' ? '正在同步…' : '立即同步'}</span><span aria-hidden="true">↻</span>
      </button>
      <button type="button" className="account-menu-item account-settings-action" onClick={onOpenSettings}>账号设置</button>
    </div>
    <button type="button" className="account-menu-item danger account-signout" onClick={onSignOut}>退出登录</button>
    {latest && <div className="account-latest">
      <div className="account-latest-copy"><span>最近阅读</span><b title={latestCourse?.name}>{latestCourse?.name}{readingChapterLabel(latest.page) !== '上次阅读篇目' ? ' · ' + readingChapterLabel(latest.page) : ''}</b></div>
      <button type="button" className="account-resume" disabled={opening} onClick={() => void resume()} aria-label="跳转到最近阅读的位置">
        {opening ? '跳转中' : '跳转'}<IconArrowRight size={13} />
      </button>
    </div>}
    <div className="account-section">
      <div className="account-section-head"><span>{slug ? scoped.name + ' · 学习记录' : '学习数据总览'}</span><small>{slug ? '当前课程' : '全站'}</small></div>
      <div className="account-metrics">
        {metrics.map(({ label, n, kind }) => {
          const clickable = kind && stats.available && (!slug || !!accountBookPath(slug, kind));
          const body = <><span className="account-metric-label">{label}{clickable && <IconArrowRight size={13} />}</span><strong>{stats.available ? fmt(n) : '—'}</strong></>;
          return clickable && kind
            ? <button type="button" className="account-metric account-metric-link" key={label} onClick={() => chooseBook(kind)}
                aria-label={'打开' + label} aria-expanded={!slug ? book === kind : undefined}>{body}</button>
            : <div className="account-metric" key={label}>{body}</div>;
        })}
      </div>
      {!slug && book && <div className="account-book-picker">
        <div className="account-section-head"><span>{book === 'wrong' ? '错题本' : '收藏本'} · 选择课程</span></div>
        {accountBookCourses(stats, book).length === 0 ? <p className="account-book-empty">暂无{book === 'wrong' ? '错题' : '收藏题目'}</p> :
          accountBookCourses(stats, book).map(c => <button key={c.slug} type="button" onClick={() => openBook(book, c.slug)}>
            <span>{c.name}</span><small>{fmt(book === 'wrong' ? c.wrongMarks : c.questionFavorites)} 题</small><IconArrowRight size={13} />
          </button>)}
      </div>}
      {!quizCourse && <div className="account-pair"><span>当前作答正确率</span><b>{accuracy === null ? '—' : accuracy + '%'}</b></div>}
      <div className="account-pair"><span>{slug ? '课程收藏' : '收藏课程'}</span><b>{stats.available ? slug ? (scoped.favorite ? '已收藏' : '未收藏') : fmt(stats.favoriteCourses) + ' 门' : '—'}</b></div>
      {!slug && <div className="account-pair"><span>背题卡片</span><b>{stats.available ? fmt(stats.quizCount) + ' 张' : '—'}</b></div>}
      {quizCourse && <div className="account-pair"><span>学习中 / 复习中 / 薄弱</span><b>{stats.available ? scoped.quiz.slice(0, 3).map(fmt).join(' / ') : '—'}</b></div>}
    </div>
    {sync.error && (sync.status === 'error' || sync.status === 'offline') && (
      <p className="account-sync-error" role="alert">同步未完成，本地记录仍保留，可重试。</p>
    )}

  </>;
}
