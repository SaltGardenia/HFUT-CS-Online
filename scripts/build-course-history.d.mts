export interface CourseContribution {
  sha: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  date: string;
}

export interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
  /** 这条提交涉及哪些章节；章节视图直接从课程 records 过滤，不另存清单。 */
  chapters?: string[];
}

export interface CourseContributor {
  key: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  commits: number;
  lastDate: string;
}

export interface CourseSourceResult {
  records: CourseUpdate[];
  contributions: CourseContribution[];
  ok: boolean;
  complete: boolean;
}

export interface CourseHistorySummary {
  records: CourseUpdate[];
  contributors: CourseContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

export interface CourseHistoryCacheOptions {
  hasToken?: boolean;
}

/** 复用判定只关心这三个字段，测试里不必拼出完整的课程条目。 */
export interface CourseHistoryReuseCandidate {
  fingerprint?: string;
  unavailable?: boolean;
  contributorsIncomplete?: boolean;
}

export interface CourseFingerprintInputs {
  files: [string, string][];
  attachmentText: string;
}

export interface CourseHistoryManifest {
  version?: number;
  generatedAt: string;
  /** 最近一次整份重建的时间；增量运行沿用旧值，用来判断何时重收上游的新提交。 */
  fullRefreshAt?: string;
  source?: string;
  anonymous?: boolean;
  courses: Record<string, CourseHistorySummary & { fingerprint?: string }>;
}

export interface GitHubCommit {
  sha?: string;
  html_url?: string;
  commit?: {
    author?: { date?: string; name?: string; email?: string };
    committer?: { date?: string; name?: string };
    message?: string;
  };
  author?: { login?: string; avatar_url?: string; html_url?: string } | null;
}

export function toUpdate(commit: GitHubCommit, sourceLabels: string[]): CourseUpdate | null;
export function toContributorCommits(commit: GitHubCommit): CourseContribution[];
export function mergeUpdates(updates: CourseUpdate[]): CourseUpdate[];
export function mergeCourseRecords(
  baseUpdates: CourseUpdate[],
  chapterEntries: { chapterId: string; records: Omit<CourseUpdate, 'sources' | 'chapters'>[] }[],
): CourseUpdate[];
export function mergeContributors(contributions: CourseContribution[]): CourseContributor[];
export function summarizeCourseHistory(
  results: CourseSourceResult[],
  manifestOk?: boolean,
): CourseHistorySummary;
export function canReuseCourseEntry(
  entry: CourseHistoryReuseCandidate | undefined,
  fingerprint: string,
  options?: CourseHistoryCacheOptions,
): boolean;
export function fingerprintOf(files: [string, string][], attachmentText?: string): string;
export function courseFingerprint(course: { id: string; name: string; semester: string; base: string }): string;
export function courseFingerprintInputs(
  course: { id: string; name: string; semester: string; base: string },
): CourseFingerprintInputs;
export function collectChapterSourcePaths(): Record<string, Record<string, string>>;
