import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { catalog } from '../content/catalog';
import { courses, findCourseByName, STUB_BASE } from '../courses/registry';
import SiteHeader from '../components/SiteHeader';
import { useFavoriteCourses, useRecentCourses } from '../lib/sync';
import { useReportHistoryTitle } from '../lib/navigationHistory';
import { contributors } from '../content/contributors';
import ContactCard from '../components/ContactCard';
import { IconArrowUpRight, IconGitHub, IconStar } from '../components/icons';
import { toggleFavorite } from '../lib/favoriteCourses';
import { useToc } from '../lib/toc';
import { QUIZ_COURSES, QUIZ_ROUTE_BY_ANY_NAME } from '../content/quizbank';
import { MotionTopButton, scrollToTop, TOP_BUTTON_SHOW_AT } from '../components/TopButton';

/** 学期分组顺序：8 个学期 */
const SEMESTERS = ['大一上', '大一下', '大二上', '大二下', '大三上', '大三下', '大四上', '大四下'];

/** 学习通题库课程（非学期课，不在 catalog/registry）：名称 → 路由，收藏与最近查看按此解析 */
const QUESTION_BANK_ROUTES: Record<string, string> = QUIZ_ROUTE_BY_ANY_NAME;

interface Card {
  semester: string;
  name: string;
  href: string;
  ready: boolean;
}

/** 首页卡片右上角挂「NEW」角标的课程：学习通题库整组在下方单独渲染，这里只列学期课程 */
const NEW_COURSES = new Set(['操作系统', '计算机网络', '智能信息处理', '机器视觉', '数字图像处理']);

const REPO_URL = 'https://github.com/SaltGardenia/HFUT-CS-Online';
/** 首页滚动位置（sessionStorage）：滚动即更新，回首页时据此恢复 */
const HOME_SCROLL_KEY = 'home-scroll-y';
/** 头像链接覆盖：站长指向个人站而非 GitHub 主页 */
const CONTRIB_LINKS: Record<string, string> = {
  SaltGardenia: 'https://saltgardenia.github.io/',
};

export default function CourseHubPage() {
  const toc = useToc();
  const reduced = useReducedMotion();
  const [contactOpen, setContactOpen] = useState(false);

  /** 后退键长按的最近记录里显示本页标题 */
  const contentRef = useRef<HTMLDivElement>(null);
  useReportHistoryTitle(contentRef);

  // 最近查看的课程（本地优先，登录后随云端合并刷新）
  const recentNames = useRecentCourses();
  // 收藏的课程（收藏先后序）；卡片星标与合并展示区共用
  const favs = useFavoriteCourses();
  // 置顶按钮：滚过约一屏内容后出现（rAF 节流，与在线练习页同款）
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setShowTop(window.scrollY > TOP_BUTTON_SHOW_AT);
    };
    const onScroll = () => {
      // 首页滚动位置就地记录：只在用户真的滚首页时写，不依赖卸载时机
      // （卸载 cleanup 里读到的 scrollY 可能已是目标课程页的位置，会把记录覆盖成课程页滚动值）
      sessionStorage.setItem(HOME_SCROLL_KEY, String(window.scrollY));
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // 站点层无正文目录，清空侧栏上报
  useEffect(() => {
    toc.report([], () => {});
    return () => toc.report([], () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 首页滚动记忆：回到首页时恢复原位，不跳回顶部。
  // 恢复在双 rAF 后执行，并在字体就绪/稍后各校正一次（首帧排版可能未稳定，过早 scrollTo 会被夹到较小值）；
  // 一旦用户主动滚动（滚轮/触摸/按键）就停止校正，避免把用户拽回去。
  useEffect(() => {
    const saved = Number(sessionStorage.getItem(HOME_SCROLL_KEY) ?? 0);
    if (!saved) return;
    let cancelled = false;
    const stop = () => {
      cancelled = true;
    };
    const apply = () => {
      // instant：绕开全局 scroll-behavior:smooth，避免恢复过程中被读到中间位置
      if (!cancelled) window.scrollTo({ top: saved, behavior: 'instant' });
    };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchmove', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    requestAnimationFrame(() => {
      requestAnimationFrame(apply);
      void document.fonts?.ready.then(() => {
        if (!cancelled) apply();
      });
      window.setTimeout(apply, 120);
      window.setTimeout(apply, 400);
    });
    return () => {
      cancelled = true;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
      window.removeEventListener('keydown', stop);
    };
  }, []);

  const groups = useMemo(() => {
    // catalog：学期 → 课程；已上线课程（registry）若不在 catalog 里则注入虚拟卡片
    const bySem = new Map<string, Card[]>();
    const push = (semester: string, c: Omit<Card, 'semester'>) => {
      if (!bySem.has(semester)) bySem.set(semester, []);
      bySem.get(semester)!.push({ ...c, semester });
    };
    for (const c of catalog) {
      const entry = findCourseByName(c.name);
      push(c.semester, {
        name: c.name,
        href: entry ? entry.base : `${STUB_BASE}/${encodeURIComponent(c.name)}`,
        ready: !!entry,
      });
    }
    for (const entry of courses) {
      if (bySem.has(entry.semester) && bySem.get(entry.semester)!.some((c) => c.name === entry.name)) continue;
      push(entry.semester, {
        name: entry.name,
        href: entry.base,
        ready: true,
      });
    }
    const order = [...SEMESTERS, ...[...bySem.keys()].filter((s) => !SEMESTERS.includes(s))];
    const groups = order
      .filter((s) => bySem.has(s))
      .map((semester) => ({ semester, cards: bySem.get(semester)! }));

    return groups;
  }, []);

  const card = (c: Card, i: number) => {
    const fav = favs.includes(c.name);
    return (
      <motion.div
        key={c.name}
        className="course-cell"
        initial={reduced ? undefined : { opacity: 0, y: 10 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.24, delay: Math.min(i * 0.03, 0.24), ease: [0.25, 0.1, 0.25, 1] }}
      >
        <Link
          to={c.href}
          className={`course-card${c.ready ? ' ready' : ''}${NEW_COURSES.has(c.name) ? ' has-new' : ''}`}
          aria-label={
            NEW_COURSES.has(c.name)
              ? `${c.name}，进入课程（新）`
              : c.ready
                ? `${c.name}，进入课程`
                : `${c.name}，查看资料统计`
          }
        >
          {NEW_COURSES.has(c.name) && (
            <span className="course-new" aria-hidden="true">
              NEW
            </span>
          )}
          <span className="course-title">{c.name}</span>
          {c.ready && <span className="course-go" aria-hidden="true">→</span>}
        </Link>
        {/* 收藏按钮：卡片 Link 的兄弟节点，避免嵌套可点击元素 */}
        <button
          type="button"
          className={`course-fav${fav ? ' on' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? `取消收藏 ${c.name}` : `收藏 ${c.name}`}
          title={fav ? '取消收藏' : '收藏'}
          onClick={() => {
            toggleFavorite(c.name);
          }}
        >
          <IconStar size={16} />
        </button>
      </motion.div>
    );
  };

  // 首屏 hero 的分节淡入（reduced-motion 下直接呈现）
  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay, ease: [0.25, 0.1, 0.25, 1] as const },
        };

  // 按课程名解析成展示卡片（数据取 catalog + registry，名字已不在资料库的忽略；
  // 学习通题库课程不在两者之内，按名称兜底到对应路由）
  const resolveCard = (name: string): Card | null => {
    const c = catalog.find((x) => x.name === name);
    const entry = findCourseByName(name);
    if (!c && !entry) {
      const href = QUESTION_BANK_ROUTES[name];
      if (!href) return null;
      return { semester: '学习通题库', name, href, ready: true };
    }
    return {
      semester: c?.semester ?? entry!.semester,
      name,
      href: entry ? entry.base : `${STUB_BASE}/${encodeURIComponent(name)}`,
      ready: !!entry,
    };
  };

  // 收藏卡片（收藏先后序在前）
  const favCards: Card[] = useMemo(() => favs.map(resolveCard).filter((x): x is Card => !!x), [favs]);
  // 最近查看卡片
  const recentCards: Card[] = useMemo(
    () => recentNames.map(resolveCard).filter((x): x is Card => !!x),
    [recentNames],
  );
  // 首屏合并展示：收藏在前，最近查看随后（与收藏重复的只出现一次）
  const shownCards: Card[] = useMemo(() => {
    const favSet = new Set(favs);
    return [...favCards, ...recentCards.filter((r) => !favSet.has(r.name))];
  }, [favCards, recentCards, favs]);

  return (
    <div className="hub-shell" ref={contentRef}>
      <SiteHeader />

      <section className="hub-hero" aria-label="站点简介">
        <div className="hub-hero-grid">
          <div className="hub-hero-lead">
            <motion.h1 className="hub-hero-name" {...rise(0)}>
              HFUT-CS-Online
            </motion.h1>
            <motion.p className="hub-hero-sub" {...rise(0.06)}>
              汇总合肥工业大学计算机与信息学院的在线课程资料
            </motion.p>
            <motion.div className="hub-hero-links" {...rise(0.12)}>
              <a className="hub-cta hub-cta-main" href={REPO_URL} target="_blank" rel="noreferrer">
                <IconGitHub size={16} />
                Github
              </a>
              <button type="button" className="hub-cta" onClick={() => setContactOpen(true)}>
                联系作者
              </button>
            </motion.div>
          </div>
        </div>
        {/* 名册：一条细线收住整页，贡献者在左，招呼在右 */}
        <motion.div className="hub-hero-foot" {...rise(0.24)}>
          <motion.span
            className="hub-hero-rule"
            aria-hidden="true"
            initial={reduced ? undefined : { scaleX: 0 }}
            animate={reduced ? undefined : { scaleX: 1 }}
            transition={reduced ? undefined : { duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className="hub-hero-credits">
            {contributors.length > 0 && (
              <div className="contrib-avatars">
                {/* 名册左压右：序号越小层级越高，左边头像盖住右边 */}
                {contributors.map((c, i) => (
                  <a key={c.login} className="contrib-avatar" href={CONTRIB_LINKS[c.login] ?? c.html_url} target="_blank" rel="noreferrer"
                     style={{ zIndex: contributors.length - i }}
                     aria-label={c.login} title={`${c.login} · ${c.repo}`}>
                    <img src={c.avatar_url} alt={c.login} loading="lazy" />
                  </a>
                ))}
              </div>
            )}
            <p className="hub-hero-welcome">欢迎 Issue &amp; PR</p>
          </div>
        </motion.div>
      </section>

      <main className="hub-main" id="catalog">
        {shownCards.length > 0 && (
          <section className="hub-sem" aria-label={favCards.length > 0 ? '收藏与最近查看' : '最近查看'}>
            <div className="hub-sem-h">
              <h2>{favCards.length > 0 ? '收藏与最近查看' : '最近查看'}</h2>
            </div>
            <div className="hub-grid">{shownCards.map(card)}</div>
          </section>
        )}
        {/* 学习通题库：背题应用（非学期课程），不走资料目录 */}
        <section className="hub-sem" aria-label="学习通题库">
          <div className="hub-sem-h">
            <h2>学习通题库</h2>
            {/* 题库共站入口：紧跟标题的「更多」，新标签页打开，不离开首页 */}
            <a
              className="hub-sem-more"
              href="https://qbank.junpgle.me/"
              target="_blank"
              rel="noreferrer"
            >
              更多
              <IconArrowUpRight size={14} />
            </a>
          </div>
          <div className="hub-grid">
            {QUIZ_COURSES.map((qc, i) => (
              <motion.div
                key={qc.slug}
                className="course-cell"
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={reduced ? undefined : { opacity: 1, y: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.24, delay: Math.min(0.06 + i * 0.03, 0.24), ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Link
                  to={`/quiz/${qc.slug}`}
                  className="course-card ready has-new"
                  aria-label={`${qc.name}，进入课程（新）`}
                >
                  {/* 卡角「NEW」：模块标题已说明是学习通题库，这里只做版本角标，读屏靠卡片名里的「新」 */}
                  <span className="course-new" aria-hidden="true">
                    NEW
                  </span>
                  <span className="course-title">{qc.name}</span>
                  <span className="course-go" aria-hidden="true">→</span>
                </Link>
                {/* 收藏按钮：卡片 Link 的兄弟节点，与学期课程卡同款 */}
                <button
                  type="button"
                  className={`course-fav${favs.includes(qc.name) ? ' on' : ''}`}
                  aria-pressed={favs.includes(qc.name)}
                  aria-label={favs.includes(qc.name) ? `取消收藏 ${qc.name}` : `收藏 ${qc.name}`}
                  title={favs.includes(qc.name) ? '取消收藏' : '收藏'}
                  onClick={() => {
                    toggleFavorite(qc.name);
                  }}
                >
                  <IconStar size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        </section>
        {groups.map((g) => (
          <section className="hub-sem" key={g.semester}>
            <div className="hub-sem-h">
              <h2>{g.semester}</h2>
              {g.semester === '公共课与杂项' && <span>不属于具体学期课程的公共资料</span>}
            </div>
            <div className="hub-grid">{g.cards.map(card)}</div>
          </section>
        ))}
      </main>
      {/* 置顶按钮 */}
      <MotionTopButton show={showTop} reduced={reduced} className="pq-top" onClick={scrollToTop} />
      <ContactCard open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
