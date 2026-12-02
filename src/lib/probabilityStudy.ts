import { useMemo, useSyncExternalStore } from 'react';
import { readQMarks, readRaw, setQMark, subscribeStore, writeRaw } from './sync/local';

export type ProbabilityStudyKind = 'favorite' | 'mistake';
export type ProbabilityResolution = 'local' | 'incoming';
export type ProbabilityClock = Readonly<Record<string, number>>;

export type ProbabilityStudyRecord =
  | {
      kind: ProbabilityStudyKind;
      questionId: string;
      value: boolean;
      clock: ProbabilityClock;
      /** 本站内部字段：把 qmarks 的时间戳与向量时钟对应起来，不写入导出文件。 */
      localUpdatedAt?: number;
    }
  | {
      kind: 'note';
      id: string;
      questionId: string;
      value: string | null;
      createdAt: string;
      clock: ProbabilityClock;
    };

export interface ProbabilityStudyBackup {
  format: 'probability-web-study';
  schemaVersion: 1;
  exportedAt: string;
  records: ProbabilityStudyRecord[];
}

interface StudySnapshot {
  deviceId: string;
  generation: number;
  records: ProbabilityStudyRecord[];
}

export interface ProbabilityConflict {
  key: string;
  local: ProbabilityStudyRecord;
  incoming: ProbabilityStudyRecord;
}

export interface ProbabilityMerge {
  merged: Map<string, ProbabilityStudyRecord>;
  conflicts: ProbabilityConflict[];
  added: number;
  updated: number;
}

export interface ProbabilityImportPlan {
  generation: number;
  incoming: ProbabilityStudyRecord[];
  merge: ProbabilityMerge;
  unknownQuestionIds: string[];
}

export const PROBABILITY_STUDY_KEY = 'hb-probability-study-v1';
const DEVICE_KEY = 'hb-probability-study-device';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,160}$/.test(value);
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function validClock(value: unknown): value is ProbabilityClock {
  return isObject(value) && Object.keys(value).length > 0 &&
    Object.entries(value).every(([id, counter]) =>
      validId(id) && typeof counter === 'number' && Number.isSafeInteger(counter) && counter > 0);
}

function validRecord(value: unknown): value is ProbabilityStudyRecord {
  if (!isObject(value) || !validId(value.questionId) || !validClock(value.clock)) return false;
  if (value.kind === 'favorite' || value.kind === 'mistake') return typeof value.value === 'boolean';
  return value.kind === 'note' && validId(value.id) && validDate(value.createdAt) &&
    (value.value === null || (typeof value.value === 'string' && Boolean(value.value.trim())));
}

function deviceId(): string {
  const saved = readRaw(DEVICE_KEY);
  if (saved && validId(saved)) return saved;
  const next = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : 'prob-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  writeRaw(DEVICE_KEY, next);
  return next;
}

function readStoredSnapshot(): StudySnapshot {
  const raw = readRaw(PROBABILITY_STUDY_KEY);
  if (raw) {
    try {
      const value: unknown = JSON.parse(raw);
      if (isObject(value) && validId(value.deviceId) &&
          typeof value.generation === 'number' && Number.isSafeInteger(value.generation) &&
          Array.isArray(value.records)) {
        return {
          deviceId: value.deviceId,
          generation: value.generation,
          records: value.records.filter(validRecord),
        };
      }
    } catch {
      // 损坏的本地索引不覆盖 qmarks；下方会从本站账本重新建立索引。
    }
  }
  return { deviceId: deviceId(), generation: 0, records: [] };
}

function writeSnapshot(snapshot: StudySnapshot): void {
  writeRaw(PROBABILITY_STUDY_KEY, JSON.stringify(snapshot));
}

function counter(clock: ProbabilityClock, device: string): number {
  return Object.hasOwn(clock, device) ? clock[device] : 0;
}

function joinClocks(left: ProbabilityClock, right: ProbabilityClock): ProbabilityClock {
  return Object.fromEntries([...new Set([...Object.keys(left), ...Object.keys(right)])].map((device) =>
    [device, Math.max(counter(left, device), counter(right, device))]));
}

function nextClock(clock: ProbabilityClock, device: string): ProbabilityClock {
  const next = counter(clock, device) + 1;
  if (!Number.isSafeInteger(next)) throw new Error('学习记录的修订号无法继续递增。');
  return { ...clock, [device]: next };
}

function compareClocks(left: ProbabilityClock, right: ProbabilityClock): 'equal' | 'left' | 'right' | 'concurrent' {
  const leftAhead = Object.entries(left).some(([device, value]) => value > counter(right, device));
  const rightAhead = Object.entries(right).some(([device, value]) => value > counter(left, device));
  if (leftAhead && rightAhead) return 'concurrent';
  if (leftAhead) return 'left';
  return rightAhead ? 'right' : 'equal';
}

export function probabilityRecordKey(record: ProbabilityStudyRecord): string {
  return record.kind === 'note' ? 'note:' + record.id : record.kind + ':' + record.questionId;
}

/**
 * 本站的收藏本 / 错题本仍以可云同步的 qmarks 为准。
 * 这里把 qmarks 变更映射到向量时钟记录，供旧站备份兼容和冲突合并使用。
 */
export function readProbabilityStudy(): StudySnapshot {
  const current = readStoredSnapshot();
  const records = new Map(current.records.map((record) => [probabilityRecordKey(record), record]));
  const qmarks = readQMarks('prob');
  let changed = false;

  for (const [kind, marks] of [
    ['favorite', qmarks.fav],
    ['mistake', qmarks.wrong],
  ] as const) {
    for (const [questionId, stamp] of Object.entries(marks)) {
      const key = kind + ':' + questionId;
      const previous = records.get(key);
      if (previous && previous.kind === kind &&
          previous.localUpdatedAt === stamp.t && previous.value === stamp.on) continue;
      records.set(key, {
        kind,
        questionId,
        value: stamp.on,
        clock: nextClock(previous?.clock ?? {}, current.deviceId),
        localUpdatedAt: stamp.t,
      });
      changed = true;
    }
  }

  if (!changed) return current;
  const next = { ...current, generation: current.generation + 1, records: [...records.values()] };
  writeSnapshot(next);
  return next;
}

function readSnapshotFromRaw(raw: string): StudySnapshot {
  if (!raw) return { deviceId: 'server', generation: 0, records: [] };
  try {
    const value: unknown = JSON.parse(raw);
    if (isObject(value) && validId(value.deviceId) &&
        typeof value.generation === 'number' && Array.isArray(value.records)) {
      return {
        deviceId: value.deviceId,
        generation: value.generation,
        records: value.records.filter(validRecord),
      };
    }
  } catch {
    // Ignore invalid cached data.
  }
  return { deviceId: 'server', generation: 0, records: [] };
}

function subscribeProbabilityStudy(callback: () => void): () => void {
  return subscribeStore(PROBABILITY_STUDY_KEY, callback);
}

/** 在题卡内订阅该题私人笔记；笔记与收藏、错题一样随本机数据更新。 */
export function useProbabilityNotes(questionId: string) {
  const raw = useSyncExternalStore(
    subscribeProbabilityStudy,
    () => readRaw(PROBABILITY_STUDY_KEY) ?? '',
    () => '',
  );
  return useMemo(() => readSnapshotFromRaw(raw).records
    .filter((record): record is Extract<ProbabilityStudyRecord, { kind: 'note' }> =>
      record.kind === 'note' && record.questionId === questionId && record.value !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [raw, questionId]);
}

export type ProbabilityNote = Extract<ProbabilityStudyRecord, { kind: 'note' }>;

export function saveProbabilityNote(questionId: string, value: string, previous?: ProbabilityNote): ProbabilityNote {
  const content = value.trim();
  if (!content) throw new Error('请先填写笔记内容。');
  const snapshot = readProbabilityStudy();
  const records = [...snapshot.records];
  let next: ProbabilityNote;

  if (previous) {
    const index = records.findIndex((record) => record.kind === 'note' && record.id === previous.id);
    const current = index >= 0 ? records[index] : undefined;
    if (!current || current.kind !== 'note' || compareClocks(current.clock, previous.clock) !== 'equal') {
      throw new Error('这条笔记已在另一个页面更新，请复制当前文字后重新打开笔记。');
    }
    if (current.value === content) return current;
    next = { ...current, value: content, clock: nextClock(current.clock, snapshot.deviceId) };
    records[index] = next;
  } else {
    next = {
      kind: 'note',
      id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10),
      questionId,
      value: content,
      createdAt: new Date().toISOString(),
      clock: nextClock({}, snapshot.deviceId),
    };
    records.push(next);
  }

  writeSnapshot({ ...snapshot, generation: snapshot.generation + 1, records });
  return next;
}

export function deleteProbabilityNote(note: ProbabilityNote): void {
  const snapshot = readProbabilityStudy();
  const records = [...snapshot.records];
  const index = records.findIndex((record) => record.kind === 'note' && record.id === note.id);
  const current = index >= 0 ? records[index] : undefined;
  if (!current || current.kind !== 'note' || compareClocks(current.clock, note.clock) !== 'equal') {
    throw new Error('这条笔记已在另一个页面更新，请刷新后再删除。');
  }
  if (current.value === null) return;
  records[index] = { ...current, value: null, clock: nextClock(current.clock, snapshot.deviceId) };
  writeSnapshot({ ...snapshot, generation: snapshot.generation + 1, records });
}

export function makeProbabilityBackup(): ProbabilityStudyBackup {
  const snapshot = readProbabilityStudy();
  const records = snapshot.records.map((record) => {
    if (record.kind === 'note') return record;
    const { localUpdatedAt: _localUpdatedAt, ...portable } = record;
    return portable;
  });
  return {
    format: 'probability-web-study',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    records,
  };
}

export function readProbabilityBackup(text: string): ProbabilityStudyBackup {
  let backup: unknown;
  try {
    backup = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('文件不是有效的 JSON。');
  }
  if (!isObject(backup) || backup.format !== 'probability-web-study' || backup.schemaVersion !== 1) {
    throw new Error('请选择旧站或本站导出的 probability-web-study 备份文件。');
  }
  if (!validDate(backup.exportedAt) || !Array.isArray(backup.records)) {
    throw new Error('备份格式不完整。');
  }
  const keys = new Set<string>();
  const records = backup.records.map((record: unknown) => {
    if (!validRecord(record)) throw new Error('备份中存在无效的学习记录。');
    const key = probabilityRecordKey(record);
    if (keys.has(key)) throw new Error('备份中存在重复的学习记录。');
    keys.add(key);
    if (record.kind === 'note') {
      const { kind, id, questionId, value, createdAt, clock } = record;
      return { kind, id, questionId, value, createdAt, clock };
    }
    const { kind, questionId, value, clock } = record;
    return { kind, questionId, value, clock };
  });
  return {
    format: 'probability-web-study',
    schemaVersion: 1,
    exportedAt: backup.exportedAt,
    records,
  };
}

export function planProbabilityImport(
  incoming: ProbabilityStudyRecord[],
  knownQuestionIds: ReadonlySet<string>,
): ProbabilityImportPlan {
  const current = readProbabilityStudy();
  const merge = planProbabilityMerge(current.records, incoming);
  const unknownQuestionIds = [...new Set(incoming
    .filter((record) => !knownQuestionIds.has(record.questionId))
    .map((record) => record.questionId))];
  return { generation: current.generation, incoming, merge, unknownQuestionIds };
}

function planProbabilityMerge(
  localRecords: ProbabilityStudyRecord[],
  incomingRecords: ProbabilityStudyRecord[],
): ProbabilityMerge {
  const merged = new Map(localRecords.map((record) => [probabilityRecordKey(record), record]));
  const conflicts: ProbabilityConflict[] = [];
  let added = 0;
  let updated = 0;

  for (const incoming of incomingRecords) {
    const key = probabilityRecordKey(incoming);
    const local = merged.get(key);
    if (!local) {
      merged.set(key, incoming);
      added++;
      continue;
    }
    if (local.questionId !== incoming.questionId ||
        (local.kind === 'note' && incoming.kind === 'note' && local.createdAt !== incoming.createdAt)) {
      throw new Error('备份中同一条笔记的标识信息不一致。');
    }
    const order = compareClocks(local.clock, incoming.clock);
    const sameValue = local.value === incoming.value;
    if (order === 'equal' && !sameValue) throw new Error('备份中同一修订号对应了不同的内容。');
    if (order === 'right') {
      merged.set(key, incoming);
      updated++;
    } else if (order === 'concurrent' && sameValue) {
      merged.set(key, { ...local, clock: joinClocks(local.clock, incoming.clock) });
      updated++;
    } else if (order === 'concurrent') {
      conflicts.push({ key, local, incoming });
    }
  }
  return { merged, conflicts, added, updated };
}

export class StaleProbabilityPreview extends Error {
  constructor() {
    super('学习记录在预览期间发生了变化，请重新核对合并预览。');
  }
}

export function applyProbabilityImport(
  plan: ProbabilityImportPlan,
  choices: ReadonlyMap<string, ProbabilityResolution>,
  knownQuestionIds: ReadonlySet<string>,
): { added: number; updated: number; conflicts: number } {
  const current = readProbabilityStudy();
  if (current.generation !== plan.generation) throw new StaleProbabilityPreview();
  const merge = planProbabilityMerge(current.records, plan.incoming);
  if (merge.conflicts.some(({ key }) => !choices.has(key))) {
    throw new Error('请完成每一项冲突的选择。');
  }
  const records = resolveProbabilityMerge(merge, choices, current.deviceId);

  // 仅把当前题库中已有的收藏 / 错题写回本站 qmarks；未知题目记录仍保存在备份账本中。
  for (const record of records) {
    if (record.kind === 'note' || !knownQuestionIds.has(record.questionId)) continue;
    const markKind = record.kind === 'favorite' ? 'fav' : 'wrong';
    const mark = readQMarks('prob')[markKind][record.questionId];
    if (record.value && !mark?.on) setQMark('prob', markKind, record.questionId, true);
    else if (!record.value && mark?.on) setQMark('prob', markKind, record.questionId, false);
  }

  const qmarks = readQMarks('prob');
  const syncedRecords = records.map((record) => {
    if (record.kind === 'note' || !knownQuestionIds.has(record.questionId)) return record;
    const markKind = record.kind === 'favorite' ? 'fav' : 'wrong';
    const stamp = qmarks[markKind][record.questionId];
    return { ...record, localUpdatedAt: stamp?.on === record.value ? stamp.t : undefined };
  });

  writeSnapshot({
    ...current,
    generation: current.generation + 1,
    records: syncedRecords,
  });
  return { added: merge.added, updated: merge.updated, conflicts: merge.conflicts.length };
}

function resolveProbabilityMerge(
  merge: ProbabilityMerge,
  choices: ReadonlyMap<string, ProbabilityResolution>,
  device: string,
): ProbabilityStudyRecord[] {
  const records = new Map(merge.merged);
  for (const { key, local, incoming } of merge.conflicts) {
    const choice = choices.get(key);
    if (!choice) throw new Error('请完成每一项冲突的选择。');
    const selected = choice === 'local' ? local : incoming;
    records.set(key, { ...selected, clock: nextClock(joinClocks(local.clock, incoming.clock), device) });
  }
  return [...records.values()];
}
