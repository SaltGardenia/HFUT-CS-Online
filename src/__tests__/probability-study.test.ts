import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyProbabilityImport,
  deleteProbabilityNote,
  makeProbabilityBackup,
  planProbabilityImport,
  readProbabilityBackup,
  readProbabilityStudy,
  saveProbabilityNote,
} from '../lib/probabilityStudy';
import { readQMarks, setQMark } from '../lib/sync/local';

const QUESTION_ID = 'probability-study-test-question';
const KNOWN = new Set([QUESTION_ID]);

beforeEach(() => {
  localStorage.clear();
});

describe('概率论学习记录与原站备份兼容', () => {
  it('私人笔记支持新增、编辑和删除墓碑，并进入原站兼容备份', () => {
    const created = saveProbabilityNote(QUESTION_ID, '条件概率：$P(A\\\\mid B)$');
    expect(created.value).toContain('$P(A\\\\mid B)$');

    const edited = saveProbabilityNote(QUESTION_ID, '贝叶斯公式：$P(A\\\\mid B)$', created);
    expect(edited.value).toContain('贝叶斯公式');
    deleteProbabilityNote(edited);

    const backup = makeProbabilityBackup();
    expect(backup.format).toBe('probability-web-study');
    expect(backup.schemaVersion).toBe(1);
    expect(backup.records).toHaveLength(1);
    expect(backup.records[0]).toMatchObject({ kind: 'note', id: created.id, value: null });
    expect('localUpdatedAt' in backup.records[0]).toBe(false);
  });

  it('导出的收藏和错题保留原站 v1 的记录结构', () => {
    setQMark('prob', 'fav', QUESTION_ID, true);
    setQMark('prob', 'wrong', QUESTION_ID, true);

    const backup = makeProbabilityBackup();
    const favorite = backup.records.find((record) => record.kind === 'favorite');
    const mistake = backup.records.find((record) => record.kind === 'mistake');
    expect(favorite).toMatchObject({ questionId: QUESTION_ID, value: true });
    expect(mistake).toMatchObject({ questionId: QUESTION_ID, value: true });
    expect(favorite?.clock).toBeTruthy();
    expect(mistake?.clock).toBeTruthy();
  });

  it('可以导入旧站 legacy-export 导出的收藏、错题和私人笔记', () => {
    const exportedAt = new Date().toISOString();
    const incoming = readProbabilityBackup(JSON.stringify({
      format: 'probability-web-study',
      schemaVersion: 1,
      exportedAt,
      records: [
        { kind: 'favorite', questionId: QUESTION_ID, value: true, clock: { legacy: 1 } },
        { kind: 'mistake', questionId: QUESTION_ID, value: true, clock: { legacy: 1 } },
        {
          kind: 'note',
          id: 'legacy_test_note',
          questionId: QUESTION_ID,
          value: '旧站评论迁移为私人笔记',
          createdAt: exportedAt,
          clock: { legacy: 1 },
        },
      ],
    }));

    const plan = planProbabilityImport(incoming.records, KNOWN);
    const result = applyProbabilityImport(plan, new Map(), KNOWN);
    expect(result.added).toBe(3);
    expect(readQMarks('prob').fav[QUESTION_ID]?.on).toBe(true);
    expect(readQMarks('prob').wrong[QUESTION_ID]?.on).toBe(true);
    expect(readProbabilityStudy().records).toContainEqual(expect.objectContaining({
      kind: 'note',
      id: 'legacy_test_note',
      value: '旧站评论迁移为私人笔记',
    }));
  });

  it('并发修改笔记时先产生冲突，确认后才采用导入版本', () => {
    const local = saveProbabilityNote(QUESTION_ID, '本机笔记');
    const incoming = [{
      kind: 'note' as const,
      id: local.id,
      questionId: QUESTION_ID,
      value: '导入文件中的笔记',
      createdAt: local.createdAt,
      clock: { remote_device: 1 },
    }];

    const plan = planProbabilityImport(incoming, KNOWN);
    expect(plan.merge.conflicts).toHaveLength(1);
    const result = applyProbabilityImport(plan, new Map([[plan.merge.conflicts[0].key, 'incoming' as const]]), KNOWN);
    expect(result.conflicts).toBe(1);
    expect(readProbabilityStudy().records).toContainEqual(expect.objectContaining({
      kind: 'note',
      id: local.id,
      value: '导入文件中的笔记',
    }));
  });

  it('保留当前题库之外的记录，不在导入时静默丢弃', () => {
    const incoming = [{
      kind: 'favorite' as const,
      questionId: 'future-question-id',
      value: true,
      clock: { legacy: 1 },
    }];
    const plan = planProbabilityImport(incoming, KNOWN);
    expect(plan.unknownQuestionIds).toEqual(['future-question-id']);
    applyProbabilityImport(plan, new Map(), KNOWN);
    expect(makeProbabilityBackup().records).toContainEqual(expect.objectContaining({
      kind: 'favorite',
      questionId: 'future-question-id',
      value: true,
    }));
  });

  it('拒绝格式错误或重复记录的备份', () => {
    expect(() => readProbabilityBackup('not json')).toThrow('不是有效的 JSON');
    const record = { kind: 'favorite', questionId: QUESTION_ID, value: true, clock: { legacy: 1 } };
    expect(() => readProbabilityBackup(JSON.stringify({
      format: 'probability-web-study',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      records: [record, record],
    }))).toThrow('重复的学习记录');
  });
});
