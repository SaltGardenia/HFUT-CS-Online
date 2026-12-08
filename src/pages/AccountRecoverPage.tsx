import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { syncManager } from '../lib/sync/manager';
import { decodeSalt, hashSecurityAnswer, passwordStrength, validateSecurityInput } from '../lib/account/security';
import { IconCheck } from '../components/icons';
import BackNav from '../components/BackNav';
import { useReportHistoryTitle } from '../lib/navigationHistory';
import GlobalFullscreenToggle from '../components/GlobalFullscreenToggle';
import ThemeToggle from '../components/ThemeToggle';
import { GlassButton } from '../components/liquid-glass';

/** 找回密码：邮箱 → 密保答案 + 密语 → 新密码。全程不发邮件。 */
type Step = 'email' | 'answer' | 'password' | 'done';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STEP_LABELS: Record<Exclude<Step, 'done'>, string> = { email: '邮箱', answer: '密保', password: '新密码' };

const STRENGTH_TEXT = { weak: '强度偏弱', ok: '强度一般', strong: '强度良好' } as const;

export default function AccountRecoverPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const presetEmail = (location.state as { email?: string } | null)?.email ?? '';

  /** 后退键长按的最近记录里显示本页标题 */
  const contentRef = useRef<HTMLDivElement>(null);
  useReportHistoryTitle(contentRef, '找回密码');
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(presetEmail);
  const [question, setQuestion] = useState('');
  const [salt, setSalt] = useState('');
  const [answer, setAnswer] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLAnchorElement>(null);

  // 每一步回到标题：读屏与键盘用户不至于停在上一步的焦点上
  useEffect(() => {
    titleRef.current?.focus();
  }, [step]);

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

  const normalizedEmail = email.trim().toLowerCase();
  const strength = passwordStrength(password);
  const stepIndex = step === 'done' ? 3 : ['email', 'answer', 'password'].indexOf(step);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!EMAIL_RE.test(normalizedEmail)) return setError('请输入正确的邮箱地址');
    setBusy(true);
    try {
      const result = await syncManager.getSecurityQuestion(normalizedEmail);
      if (result.locked) {
        setError('尝试次数过多，请 1 小时后再试');
      } else if (!result.exists || !result.question || !result.salt) {
        setError('该邮箱没有设置密保，无法自助找回');
      } else {
        setQuestion(result.question);
        setSalt(result.salt);
        setStep('answer');
      }
    } catch (err) {
      setError(err instanceof Error && err.message === 'SECURITY_UNSUPPORTED' ? '当前暂不支持自助找回' : '无法连接服务器，请稍后重试');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const invalid = validateSecurityInput({ question: question || 'x', answer, passphrase });
    if (invalid && invalid !== '请选择或填写密保问题') return setError(invalid);
    setBusy(true);
    try {
      const { iterations, saltHex } = decodeSalt(salt);
      const answerHash = await hashSecurityAnswer(answer, passphrase, saltHex, iterations);
      const result = await syncManager.verifySecurityAnswer(normalizedEmail, answerHash);
      if (result.ok) {
        setToken(result.token);
        setStep('password');
      } else if (result.reason === 'locked') {
        setError('尝试次数过多，请 1 小时后再试');
      } else if (result.reason === 'unsupported') {
        setError('当前暂不支持自助找回');
      } else if (result.reason === 'wrong') {
        setError(result.left && result.left > 0 ? `答案或密语不正确，还可尝试 ${result.left} 次` : '答案或密语不正确');
      } else {
        setError('校验过期，请重新开始');
        setStep('email');
      }
    } catch {
      setError('无法连接服务器，请稍后重试');
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError('密码至少 6 位');
    if (password !== confirm) return setError('两次输入的密码不一致');
    setBusy(true);
    try {
      const result = await syncManager.resetPasswordWithToken(token, password);
      if (result.ok) {
        setStep('done');
      } else if (result.reason === 'unsupported') {
        setError('重置服务尚未部署，请联系作者');
      } else if (result.reason === 'rate_limited') {
        setError('操作过于频繁，请稍后再试');
      } else {
        setError('重置链接已失效，请重新走一遍找回流程');
        setStep('email');
      }
    } catch {
      setError('无法连接服务器，请稍后重试');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="acct-shell" ref={contentRef}>
      <header className="hub-topbar">
        <div className="hub-topbar-left">
          {/* 与账号设置页一致：页面名用 GlassButton（玻璃落在 Link 上），
              不再套手写 .nav-pill 外壳，否则玻璃下面会露出第二重胶囊 */}
          <BackNav />
          <div className="topbar-glass topbar-title">
            <GlassButton asChild size="sm" material="tinted" title="找回密码">
              <Link to="/account" className="topbar-ctl" ref={titleRef} tabIndex={-1}>
                找回密码
              </Link>
            </GlassButton>
          </div>
        </div>
        <div className="hub-topbar-right">
          <GlobalFullscreenToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="acct-main">
        <ol className="acct-steps" aria-label="步骤">
          {(['email', 'answer', 'password'] as const).map((key, i) => (
            <li key={key} className={step === key ? 'active' : stepIndex > i ? 'done' : ''}>
              <span aria-hidden="true">{stepIndex > i ? <IconCheck size={12} /> : i + 1}</span>{STEP_LABELS[key]}
            </li>
          ))}
        </ol>

        <div className="acct-card material">
          {error && <p className="auth-error" role="alert">{error}</p>}

          {step === 'email' && (
            <form className="auth-form" onSubmit={lookup}>
              <label className="auth-field">
                <span>注册邮箱</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  required
                  autoFocus
                />
              </label>
              <div className="acct-actions">
                <GlassButton size="sm" type="submit" disabled={busy}>{busy ? '查询中…' : '下一步'}</GlassButton>
              </div>
            </form>
          )}

          {step === 'answer' && (
            <form className="auth-form" onSubmit={verify}>
              <p className="acct-question">{question}</p>
              <label className="auth-field">
                <span>答案</span>
                <input value={answer} onChange={(e) => setAnswer(e.target.value)} autoComplete="off" autoFocus />
              </label>
              <label className="auth-field">
                <span>密语</span>
                <input value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="off" />
              </label>
              <div className="acct-actions">
                <button type="button" className="auth-switch" onClick={() => { setStep('email'); setError(null); }}>换个邮箱</button>
                <GlassButton size="sm" type="submit" disabled={busy}>{busy ? '校验中…' : '下一步'}</GlassButton>
              </div>
            </form>
          )}

          {step === 'password' && (
            <form className="auth-form" onSubmit={reset}>
              <label className="auth-field">
                <span>新密码</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  autoFocus
                />
              </label>
              {password && <p className={`acct-strength ${strength}`}>{STRENGTH_TEXT[strength]}</p>}
              <label className="auth-field">
                <span>确认新密码</span>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                />
              </label>
              <div className="acct-actions">
                <GlassButton size="sm" type="submit" disabled={busy}>{busy ? '请稍候…' : '重置密码'}</GlassButton>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="auth-form">
              <p className="acct-done">密码已重置</p>
              <div className="acct-actions">
                <GlassButton size="sm" type="button" onClick={() => navigate('/')}>回到首页</GlassButton>
              </div>
            </div>
          )}
        </div>

        <p className="acct-foot">忘记密保答案请联系作者</p>
      </main>
    </div>
  );
}
