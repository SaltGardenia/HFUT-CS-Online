import * as local from './local';
import { courses } from '../../courses/registry';
import { QUIZ_COURSES } from '../../content/quizbank';
import { PROGRESS_STORES, courseNameBySlug, courseSlugByName, quizCloudCourse } from './keys';

export interface CourseLearningStats {
  slug: string;
  name: string;
  recorded: number;
  right: number;
  wrong: number;
  revealed: number;
  reading: number;
  readingPercent: number | null;
  latestSection: string | null;
  latestReadingPage: string | null;
  latestReadingAt: number;
  questionFavorites: number;
  wrongMarks: number;
  favorite: boolean;
  recentAt: number;
  quiz: [number, number, number, number];
}

const blank = (slug: string): CourseLearningStats => ({
  slug, name: courseNameBySlug(slug) ?? slug, recorded: 0, right: 0, wrong: 0,
  revealed: 0, reading: 0, readingPercent: null, latestSection: null,
  latestReadingPage: null, latestReadingAt: 0, questionFavorites: 0,
  wrongMarks: 0, favorite: false, recentAt: 0, quiz: [0, 0, 0, 0],
});

/** 只统计当前账号的合并缓存，不发起任何云端请求。计数不是历史作答次数。 */
export function readAccountStats(userId: string) {
  const byCourse = new Map<string, CourseLearningStats>();
  const get = (slug: string) => {
    let item = byCourse.get(slug);
    if (!item) { item = blank(slug); byCourse.set(slug, item); }
    return item;
  };
  // 切换账号时先清旧缓存，不能把其他账号的数据展示给当前账号。
  const available = local.readOwner() === userId;
  if (available) {
    for (const store of PROGRESS_STORES) {
      for (const value of Object.values(local.readProgress(store.key))) {
        if (typeof value !== 'string' || !value) continue;
        const c = get(store.course);
        c.recorded++;
        if (value === 'right') c.right++;
        else if (value === 'wrong') c.wrong++;
        else if (value === 'revealed') c.revealed++;
      }
    }
    for (const [page, entry] of Object.entries(local.readReading())) {
      if (!entry || !Number.isFinite(entry.p) || !Number.isFinite(entry.t)) continue;
      const c = get(entry.c || page.split('/')[1] || 'hub');
      c.reading++;
      if (entry.t >= c.latestReadingAt) {
        c.latestReadingAt = entry.t;
        c.latestReadingPage = page;
        c.latestSection = typeof entry.s === 'string' ? entry.s : null;
        c.readingPercent = Math.round(Math.max(0, Math.min(1, entry.p)) * 100);
      }
    }
    for (const slug of local.qmarkCourses()) {
      const marks = local.readQMarks(slug);
      const fav = Object.values(marks.fav).filter(x => x.on).length;
      const wrong = Object.values(marks.wrong).filter(x => x.on).length;
      const mastered = Object.values(marks.mastered).filter(x => x.on).length;
      if (fav || wrong || mastered) { const c = get(QUIZ_COURSES.some(q => q.slug === slug) ? quizCloudCourse(slug) : slug); c.questionFavorites += fav; c.wrongMarks += wrong; }
    }
    for (const slug of local.quizCardCourses()) {
      for (const card of Object.values(local.readQuizCards(slug))) {
        if (Number.isInteger(card.st) && card.st >= 0 && card.st <= 3) {
          get(quizCloudCourse(slug)).quiz[card.st]++;
        }
      }
    }
    for (const name of local.readFavorites()) get(courseSlugByName(name)).favorite = true;
    const recentMeta = local.readRecentMeta();
    for (const name of local.readRecent()) {
      const time = recentMeta[name];
      const c = get(courseSlugByName(name));
      c.recentAt = Number.isFinite(time) ? time : 0;
    }
  }
  const courses = [...byCourse.values()].sort((a, b) =>
    Math.max(b.recentAt, b.latestReadingAt) - Math.max(a.recentAt, a.latestReadingAt) ||
    b.recorded - a.recorded || a.name.localeCompare(b.name, 'zh-CN'));
  const totals = blank('');
  for (const c of courses) {
    totals.recorded += c.recorded;
    totals.right += c.right;
    totals.wrong += c.wrong;
    totals.revealed += c.revealed;
    totals.reading += c.reading;
    totals.questionFavorites += c.questionFavorites;
    totals.wrongMarks += c.wrongMarks;
    c.quiz.forEach((n, i) => { totals.quiz[i] += n; });
  }
  return { available, courses, totals,
    favoriteCourses: courses.filter(c => c.favorite).length,
    quizCount: totals.quiz.reduce((a, b) => a + b, 0),
    latestReading: courses.filter(c => c.latestReadingPage).sort((a, b) => b.latestReadingAt - a.latestReadingAt)[0] ?? null,
  };
}

export function currentAccuracy(c: Pick<CourseLearningStats, 'right' | 'wrong'>): number | null {
  const judged = c.right + c.wrong;
  return judged ? Math.round(100 * c.right / judged) : null;
}

/** 首页不设课程范围；题库路由须保留 quiz/ 前缀，与收藏及背题账一致。 */
export function accountCourseSlug(pathname: string): string | null {
  const [first, second] = pathname.split('/').filter(Boolean);
  if (first === 'quiz' && QUIZ_COURSES.some(q => q.slug === second)) return 'quiz/' + second;
  if (first && courses.some(c => c.ready && c.base === '/' + first)) return first;
  return null;
}

export function scopedAccountStats(stats: ReturnType<typeof readAccountStats>, slug: string | null): CourseLearningStats {
  return slug === null ? stats.totals : stats.courses.find(c => c.slug === slug) ?? blank(slug);
}

export type AccountBookKind = 'wrong' | 'fav';

/** 已有题库路由；无在线练习的课程不生成无效链接。 */
export function accountBookPath(slug: string, kind: AccountBookKind): string | null {
  if (QUIZ_COURSES.some(q => 'quiz/' + q.slug === slug)) return '/' + slug + '/book/' + kind;
  if (!PROGRESS_STORES.some(s => s.course === slug)) return null;
  return '/' + slug + '/practice/' + (kind === 'wrong' ? 'wrongbook' : 'favorites');
}

export function accountBookCourses(stats: ReturnType<typeof readAccountStats>, kind: AccountBookKind) {
  const countKey = kind === 'wrong' ? 'wrongMarks' : 'questionFavorites';
  return stats.courses.filter(c => c[countKey] > 0 && accountBookPath(c.slug, kind))
    .sort((a, b) => b[countKey] - a[countKey] || a.name.localeCompare(b.name, 'zh-CN'));
}
