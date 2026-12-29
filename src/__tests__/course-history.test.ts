/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  canReuseCourseEntry,
  collectChapterSourcePaths,
  fingerprintOf,
  mergeCourseRecords,
  mergeContributors,
  mergeUpdates,
  summarizeCourseHistory,
  toContributorCommits,
} from '../../scripts/build-course-history.mjs';

interface Contribution {
  sha: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  date: string;
}

interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
}

const contribution = (overrides: Partial<Contribution> = {}): Contribution => ({
  sha: 'commit-1',
  name: 'Alice Example',
  login: 'alice',
  date: '2026-12-14T08:00:00.000Z',
  ...overrides,
});

const update = (
  sha: string,
  date: string,
  sources: string[],
): CourseUpdate => ({
  sha,
  date,
  author: 'alice',
  message: 'Update course material',
  url: 'https://github.com/example/repo/commit/' + sha,
  sources,
});

describe('course history aggregation', () => {
  it('deduplicates the same commit found through multiple Git paths and merges source labels', () => {
    const merged = mergeUpdates([
      update('same-sha', '2026-12-14T08:00:00.000Z', ['课程内容']),
      update('same-sha', '2026-12-14T08:00:00.000Z', ['附件 · sunmiao0301']),
      update('newer-sha', '2026-12-15T08:00:00.000Z', ['课程内容']),
    ]);

    expect(merged.map((record) => record.sha)).toEqual(['newer-sha', 'same-sha']);
    expect(merged.find((record) => record.sha === 'same-sha')?.sources)
      .toEqual(['课程内容', '附件 · sunmiao0301']);
  });

  it('recognizes GitHub noreply logins and Co-authored-by contributors', () => {
    const contributors = toContributorCommits({
      sha: 'coauthored-sha',
      commit: {
        author: {
          name: 'Alice Example',
          email: '123456+alice@users.noreply.github.com',
          date: '2026-12-14T08:00:00.000Z',
        },
        message: [
          'docs: update course notes',
          '',
          'Co-authored-by: Bob Example <987654+bob@users.noreply.github.com>',
        ].join('\n'),
      },
      author: {
        login: 'alice',
        avatar_url: 'https://github.com/alice.png',
        html_url: 'https://github.com/alice',
      },
    });

    expect(contributors.map(({ name, login }) => ({ name, login }))).toEqual([
      { name: 'Alice Example', login: 'alice' },
      { name: 'Bob Example', login: 'bob' },
    ]);
  });

  it('counts a contributor once per commit even when the same commit appears more than once', () => {
    const merged = mergeContributors([
      contribution({ sha: 'same-sha', name: 'Alice Example', login: 'alice' }),
      contribution({ sha: 'same-sha', name: 'Alice E.', login: 'ALICE' }),
      contribution({
        sha: 'another-sha',
        name: 'Alice Example',
        login: 'alice',
        date: '2026-12-15T08:00:00.000Z',
      }),
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].login).toBe('alice');
    expect(merged[0].commits).toBe(2);
    expect(merged[0].lastDate).toBe('2026-12-15T08:00:00.000Z');
  });

  it('does not merge different GitHub accounts that happen to share a display name', () => {
    const merged = mergeContributors([
      contribution({ sha: 'first', name: 'Alex Chen', login: 'alex-one' }),
      contribution({ sha: 'second', name: 'Alex Chen', login: 'alex-two' }),
    ]);

    expect(merged).toHaveLength(2);
    expect(merged.map((person) => person.login).sort()).toEqual(['alex-one', 'alex-two']);
  });

  it('keeps successful source data while marking the course history incomplete if another source fails', () => {
    const summary = summarizeCourseHistory([
      {
        records: [update('available-sha', '2026-12-14T08:00:00.000Z', ['课程内容'])],
        contributions: [contribution({ sha: 'available-sha' })],
        ok: true,
        complete: true,
      },
      {
        records: [],
        contributions: [],
        ok: false,
        complete: false,
      },
    ]);

    expect(summary.records.map((record) => record.sha)).toEqual(['available-sha']);
    expect(summary.contributors).toHaveLength(1);
    expect(summary.unavailable).toBe(false);
    expect(summary.contributorsIncomplete).toBe(true);
  });

  it('distinguishes fully unavailable data and an invalid attachment manifest', () => {
    const unavailable = summarizeCourseHistory([{
      records: [],
      contributions: [],
      ok: false,
      complete: false,
    }]);
    const invalidManifest = summarizeCourseHistory([{
      records: [],
      contributions: [],
      ok: true,
      complete: true,
    }], false);

    expect(unavailable.unavailable).toBe(true);
    expect(unavailable.contributorsIncomplete).toBe(true);
    expect(invalidManifest.unavailable).toBe(false);
    expect(invalidManifest.contributorsIncomplete).toBe(true);
  });

  it('reuses one deduplicated course records list and tags the chapters each commit touched', () => {
    const shared = {
      sha: 'shared-sha',
      date: '2026-12-15T08:00:00.000Z',
      author: 'alice',
      message: 'Update two chapters together',
      url: 'https://github.com/example/repo/commit/shared-sha',
    };
    const merged = mergeCourseRecords(
      [update('shared-sha', '2026-12-15T08:00:00.000Z', ['课程内容'])],
      [
        {
          chapterId: 'ch2',
          records: [
            shared,
            {
              sha: 'chapter-only',
              date: '2026-12-10T08:00:00.000Z',
              author: 'bob',
              message: 'Update chapter two only',
              url: 'https://github.com/example/repo/commit/chapter-only',
            },
          ],
        },
        { chapterId: 'ch1', records: [shared] },
      ],
    );

    expect(merged.map((record) => record.sha)).toEqual(['shared-sha', 'chapter-only']);
    expect(merged[0].chapters).toEqual(['ch1', 'ch2']);
    expect(merged[1].chapters).toEqual(['ch2']);
    expect(merged[1].sources).toEqual(['课程内容']);
    expect(merged[0].sources).toEqual(['课程内容']);
    expect('chapters' in merged[1]).toBe(true);
  });
});

describe('course history incremental cache', () => {
  const files = (): [string, string][] => [['src/content/os/ch1.ts', 'const a = 1;']];

  it('fingerprints content, and changes when any file or the attachment manifest changes', () => {
    const base = fingerprintOf(files(), '{"cats":[]}');
    expect(fingerprintOf(files(), '{"cats":[]}')).toBe(base);
    // 文件内容变了
    expect(fingerprintOf([['src/content/os/ch1.ts', 'const a = 2;']], '{"cats":[]}')).not.toBe(base);
    // 新增/删除文件
    expect(fingerprintOf([...files(), ['src/content/os/ch2.ts', '']], '{"cats":[]}')).not.toBe(base);
    // 附件清单变了
    expect(fingerprintOf(files(), '{"cats":[1]}')).not.toBe(base);
    // 文件顺序不影响结果
    expect(fingerprintOf([...files()].reverse(), '{"cats":[]}')).toBe(base);
  });

  it('reuses only entries whose fingerprint still matches', () => {
    const entry = { fingerprint: 'abc', unavailable: false, contributorsIncomplete: false };
    expect(canReuseCourseEntry(entry, 'abc', { hasToken: true })).toBe(true);
    expect(canReuseCourseEntry(entry, 'abd', { hasToken: true })).toBe(false);
    expect(canReuseCourseEntry({ ...entry, fingerprint: undefined }, 'abc', {})).toBe(false);
    expect(canReuseCourseEntry(undefined, 'abc', {})).toBe(false);
  });

  it('retries entries that came back unavailable or incomplete when a token is available', () => {
    const entry = { fingerprint: 'abc', unavailable: true, contributorsIncomplete: false };
    expect(canReuseCourseEntry(entry, 'abc', { hasToken: true })).toBe(false);
    const incomplete = { fingerprint: 'abc', unavailable: false, contributorsIncomplete: true };
    // 匿名构建没法补全，带 token 的构建应该重试
    expect(canReuseCourseEntry(incomplete, 'abc', { hasToken: false })).toBe(true);
    expect(canReuseCourseEntry(incomplete, 'abc', { hasToken: true })).toBe(false);
  });
});

describe('chapter source mapping', () => {
  it('maps chapter ids to their real source files, including renamed and multi-chapter files', () => {
    const sources = collectChapterSourcePaths();

    expect(sources['/os']).toMatchObject({
      ch1: 'src/content/os/ch1.ts',
      ch8: 'src/content/os/bonus.ts',
    });
    expect(sources['/mv'].deck12).toBe('src/content/courses/mv/ch12.ts');
    expect(sources['/ee']).toMatchObject({
      c1: 'src/content/ee/circuit.ts',
      c6: 'src/content/ee/circuit.ts',
      c7: 'src/content/ee/analog1.ts',
      c15: 'src/content/ee/analog2.ts',
    });
    expect(sources['/net']).toMatchObject({
      ch4: 'src/content/net/ch4.ts',
      ch5: 'src/content/net/ch5-lan.ts',
      ch6: 'src/content/net/ch5.ts',
      ch8: 'src/content/net/ch7.ts',
    });
    expect(sources['/ai']).toBeUndefined();
    // 章节总数是内容清单的变更探针：增删章节或课程扩讲后，把这里同步成新总数
    // （失败信息里「expected <实际值>」就是要填的值）。它挡的是「映射漏掉某门课
    // 的某个章节文件」，不是课程数量本身。
    expect(Object.values(sources).reduce((sum, chapters) => sum + Object.keys(chapters).length, 0)).toBe(257);
  });
});
