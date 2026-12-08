import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSync } from '../lib/sync';
import { syncManager } from '../lib/sync/manager';
import { buildSecuritySetup, passwordStrength, SECURITY_QUESTIONS, validateSecurityInput } from '../lib/account/security';
import BackNav from '../components/BackNav';
import { useReportHistoryTitle } from '../lib/navigationHistory';
import GlobalFullscreenToggle from '../components/GlobalFullscreenToggle';
import ThemeToggle from '../components/ThemeToggle';
import AccountButton from '../components/AccountButton';
import { GlassButton } from '../components/liquid-glass';

const CUSTOM = '__custom__';
const STRENGTH_TEXT = { weak: '强度偏弱', ok: '强度一般', strong: '强度良好' } as const;

const authErrorText = (err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  if (/invalid login credentials/i.test(msg)) return '密码不正确';
  if (/password should be at least|password.*6 characters/i.test(msg)) return '密码至少 6 位';
  if (/same password|should be different/i.test(msg)) return '新密码不能与旧密码相同';
  if (/rate limit|too many|for security purposes/i.test(msg)) return '操作过于频繁，请稍后再试';
  if (/failed to fetch|network/i.test(msg)) return '网络不可用，请检查连接';
  return '操作失败，请稍后重试';
};

type Notice = { kind: 'ok' | 'error'; text: string } | null;

function Fields({ children }: { children: React.ReactNode }) {
  return <div className="acct-card material">{children}</div>;
}

/** 账号设置：昵称、密码、密保、注销。未登录时提示去登录。 */
export default function AccountPage() {
  const sync = useSync();
  const navigate = useNavigate();
  const user = sync.user;

  /** 后退键长按的最近记录里显示本页标题 */
  const contentRef = useRef<HTMLDivElement>(null);
  useReportHistoryTitle(contentRef, '账号设置');

  // 昵称
  const [nickname, setNickname] = useState(user?.displayName ?? '');
  const [nickNotice, setNickNotice] = useState<Notice>(null);
  const [nickBusy, setNickBusy] = useState(false);

  // 密码
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdNotice, setPwdNotice] = useState<Notice>(null);
  const [pwdBusy, setPwdBusy] = useState(false);

  // 密保
  const [questionPick, setQuestionPick] = useState<string>(SECURITY_QUESTIONS[0]);
  const [customQuestion, setCustomQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [secNotice, setSecNotice] = useState<Notice>(null);
  const [secBusy, setSecBusy] = useState(false);

  // 注销：输入邮箱确认
  const [deleteText, setDeleteText] = useState('');
  const [deleteNotice, setDeleteNotice] = useState<Notice>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    setNickname(sync.user?.displayName ?? '');
  }, [sync.user?.displayName]);

  // 主题色挂在 html 上（与课程页同一套 --deck-accent），离开时清掉。
  // 只在原本没有主题时设置，并重生设置前宿主效应已经声明过的 —— 原实现会把它删掉。
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.deck) return;
    html.dataset.deck = 'algo';
    return () => {
      delete html.dataset.deck;
    };
  }, []);

  if (!sync.enabled) {
    return (
      <div className="acct-shell" ref={contentRef}>
        <PageHead />
        <main className="acct-main">
          <Fields><p className="acct-empty">账号功能未启用</p></Fields>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="acct-shell" ref={contentRef}>
        <PageHead />
        <main className="acct-main">
          <Fields>
            <p className="acct-empty">登录后可管理账号</p>
            <div className="acct-actions">
              <GlassButton asChild size="sm"><Link to="/">回到首页登录</Link></GlassButton>
            </div>
          </Fields>
        </main>
      </div>
    );
  }

  const saveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = nickname.trim();
    if (name.length < 2 || name.length > 20) {
      setNickNotice({ kind: 'error', text: '昵称 2～20 个字' });
      return;
    }
    setNickBusy(true);
    setNickNotice(null);
    try {
      await syncManager.updateDisplayName(name);
      setNickNotice({ kind: 'ok', text: '昵称已保存' });
    } catch (err) {
      setNickNotice({ kind: 'error', text: authErrorText(err) });
    } finally {
      setNickBusy(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdNotice(null);
    if (newPassword.length < 6) return setPwdNotice({ kind: 'error', text: '密码至少 6 位' });
    if (newPassword !== confirmPassword) return setPwdNotice({ kind: 'error', text: '两次输入的密码不一致' });
    setPwdBusy(true);
    try {
      await syncManager.changePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPwdNotice({ kind: 'ok', text: '密码已更新' });
    } catch (err) {
      setPwdNotice({ kind: 'error', text: authErrorText(err) });
    } finally {
      setPwdBusy(false);
    }
  };

  const saveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = questionPick === CUSTOM ? customQuestion : questionPick;
    const invalid = validateSecurityInput({ question, answer, passphrase });
    if (invalid) return setSecNotice({ kind: 'error', text: invalid });
    setSecBusy(true);
    setSecNotice(null);
    try {
      const setup = await buildSecuritySetup(question, answer, passphrase);
      const saved = await syncManager.saveSecurity(setup);
      if (!saved) {
        setSecNotice({ kind: 'error', text: '当前暂不支持保存密保' });
      } else {
        setAnswer('');
        setPassphrase('');
        setSecNotice({ kind: 'ok', text: '密保已更新' });
      }
    } catch (err) {
      setSecNotice({ kind: 'error', text: authErrorText(err) });
    } finally {
      setSecBusy(false);
    }
  };

  const deleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteText.trim().toLowerCase() !== (user.email ?? '').toLowerCase()) {
      setDeleteNotice({ kind: 'error', text: '输入的邮箱与账号不一致' });
      return;
    }
    setDeleteBusy(true);
    setDeleteNotice(null);
    try {
      await syncManager.deleteAccount();
      navigate('/');
    } catch (err) {
      setDeleteNotice({ kind: 'error', text: authErrorText(err) });
      setDeleteBusy(false);
    }
  };

  const strength = passwordStrength(newPassword);

  return (
    <div className="acct-shell" ref={contentRef}>
      <PageHead />
      <main className="acct-main">
        <section className="acct-group">
          <h2 className="acct-group-title">个人资料</h2>
          <Fields>
            <form className="auth-form" onSubmit={saveNickname}>
              <label className="auth-field">
                <span>昵称</span>
                <input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20} placeholder="2～20 个字" />
              </label>
              <p className="acct-meta">
                邮箱 {user.email ?? '—'}
                {user.createdAt && <> · 注册于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}</>}
              </p>
              {nickNotice && <p className={nickNotice.kind === 'ok' ? 'auth-notice' : 'auth-error'} role="status">{nickNotice.text}</p>}
              <div className="acct-actions">
                <GlassButton size="sm" type="submit" disabled={nickBusy}>{nickBusy ? '保存中…' : '保存昵称'}</GlassButton>
              </div>
            </form>
          </Fields>
        </section>

        <section className="acct-group">
          <h2 className="acct-group-title">密码</h2>
          <Fields>
            <form className="auth-form" onSubmit={savePassword}>
              <label className="auth-field">
                <span>新密码</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                />
              </label>
              {newPassword && <p className={`acct-strength ${strength}`}>{STRENGTH_TEXT[strength]}</p>}
              <label className="auth-field">
                <span>确认新密码</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                />
              </label>
              {pwdNotice && <p className={pwdNotice.kind === 'ok' ? 'auth-notice' : 'auth-error'} role="status">{pwdNotice.text}</p>}
              <div className="acct-actions">
                <GlassButton size="sm" type="submit" disabled={pwdBusy}>{pwdBusy ? '保存中…' : '修改密码'}</GlassButton>
              </div>
            </form>
          </Fields>
        </section>

        <section className="acct-group">
          <h2 className="acct-group-title">密保</h2>
          <Fields>
            <form className="auth-form" onSubmit={saveSecurity}>
              <label className="auth-field">
                <span>问题</span>
                <div className="auth-select">
                  <select value={questionPick} onChange={(e) => setQuestionPick(e.target.value)}>
                    {SECURITY_QUESTIONS.map((q) => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                    <option value={CUSTOM}>自填问题…</option>
                  </select>
                </div>
              </label>
              {questionPick === CUSTOM && (
                <label className="auth-field">
                  <span>自填问题</span>
                  <input value={customQuestion} onChange={(e) => setCustomQuestion(e.target.value)} maxLength={40} />
                </label>
              )}
              <label className="auth-field">
                <span>答案</span>
                <input value={answer} onChange={(e) => setAnswer(e.target.value)} autoComplete="off" />
              </label>
              <label className="auth-field">
                <span>密语</span>
                <input value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="off" />
              </label>
              {secNotice && <p className={secNotice.kind === 'ok' ? 'auth-notice' : 'auth-error'} role="status">{secNotice.text}</p>}
              <div className="acct-actions">
                <GlassButton size="sm" type="submit" disabled={secBusy}>{secBusy ? '保存中…' : '更新密保'}</GlassButton>
              </div>
            </form>
          </Fields>
        </section>

        <section className="acct-group">
          <h2 className="acct-group-title danger">注销账号</h2>
          <Fields>
            <form className="auth-form" onSubmit={deleteAccount}>
              <p className="acct-danger-tip">注销后学习记录不可恢复，且该邮箱可被重新注册。</p>              <label className="auth-field">
                <span>输入注册邮箱确认</span>
                <input
                  value={deleteText}
                  onChange={(e) => setDeleteText(e.target.value)}
                  autoComplete="off"
                  placeholder={user.email ?? ''}
                />
              </label>
              {deleteNotice && <p className="auth-error" role="status">{deleteNotice.text}</p>}
              <div className="acct-actions">
                <button type="submit" className="acct-danger-btn" disabled={deleteBusy}>{deleteBusy ? '注销中…' : '注销账号'}</button>
              </div>
            </form>
          </Fields>
        </section>
      </main>
    </div>
  );
}

function PageHead() {
  return (
    <header className="hub-topbar">
      <div className="hub-topbar-left">
        {/* 与课程页一致：层级返回（↰）+ 历史后退（←）+ 页面名，三枚同款玻璃胶囊 */}
        <BackNav />
        <div className="topbar-glass topbar-title">
          <GlassButton asChild size="sm" material="tinted" title="账号设置">
            <Link to="/" className="topbar-ctl">
              账号设置
            </Link>
          </GlassButton>
        </div>
      </div>
      <div className="hub-topbar-right">
        <GlobalFullscreenToggle />
        <ThemeToggle />
        {/* 与课程页一致：已登录时这里是账户菜单，未登录时是登录入口 */}
        <AccountButton />
      </div>
    </header>
  );
}
