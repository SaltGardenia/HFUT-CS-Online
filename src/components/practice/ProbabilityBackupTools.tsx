import { useMemo, useRef, useState } from 'react';
import './ProbabilityStudy.css';
import { probPapers } from '../../content/prob/practice';
import {
  applyProbabilityImport,
  makeProbabilityBackup,
  planProbabilityImport,
  readProbabilityBackup,
  StaleProbabilityPreview,
  type ProbabilityImportPlan,
  type ProbabilityResolution,
  type ProbabilityStudyRecord,
} from '../../lib/probabilityStudy';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassButton,
} from '../liquid-glass';

function downloadJson(content: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function recordLabel(record: ProbabilityStudyRecord): string {
  if (record.kind === 'note') return record.value ?? '已删除笔记';
  if (record.kind === 'favorite') return record.value ? '已收藏' : '已取消收藏';
  return record.value ? '已标记错题' : '已移出错题本';
}

/** 兼容原站 probability-web-study v1；收藏 / 错题回写本站云同步账本，笔记留在本机。 */
export default function ProbabilityBackupTools() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [plan, setPlan] = useState<ProbabilityImportPlan | null>(null);
  const [choices, setChoices] = useState<Record<string, ProbabilityResolution>>({});
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const knownQuestionIds = useMemo(
    () => new Set(probPapers.flatMap((paper) => paper.questions.map((question) => question.id))),
    [],
  );
  const questionTitles = useMemo(() => new Map(
    probPapers.flatMap((paper) => paper.questions.map((question) => [
      question.id,
      question.question.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 76),
    ] as const)),
  ), []);

  const exportBackup = () => {
    try {
      const backup = makeProbabilityBackup();
      downloadJson(JSON.stringify(backup, null, 2), 'probability-study-' + backup.exportedAt.slice(0, 10) + '.json');
      setStatus('已导出 ' + backup.records.length + ' 条学习记录。');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法导出学习记录。');
    }
  };

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const backup = readProbabilityBackup(await file.text());
      const nextPlan = planProbabilityImport(backup.records, knownQuestionIds);
      setPlan(nextPlan);
      setChoices({});
      setStatus('');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法读取备份文件。');
      setPlan(null);
    }
  };

  const apply = () => {
    if (!plan) return;
    const selected = new Map(Object.entries(choices));
    try {
      const result = applyProbabilityImport(plan, selected, knownQuestionIds);
      setStatus(
        '合并完成：新增 ' + result.added + ' 条，更新 ' + result.updated +
        ' 条，手动解决冲突 ' + result.conflicts + ' 条。',
      );
      setPlan(null);
      setChoices({});
      setError('');
    } catch (cause) {
      if (cause instanceof StaleProbabilityPreview) {
        setPlan(planProbabilityImport(plan.incoming, knownQuestionIds));
        setChoices({});
        setError('本机记录在预览期间发生了变化，已刷新预览，请重新核对冲突。');
      } else {
        setError(cause instanceof Error ? cause.message : '学习记录合并失败。');
      }
    }
  };

  const unresolved = plan?.merge.conflicts.filter((conflict) => !choices[conflict.key]).length ?? 0;
  const pending = plan ? plan.merge.added + plan.merge.updated + plan.merge.conflicts.length : 0;

  return (
    <section className="prob-study-tools material" aria-label="学习记录与备份">
      <div className="prob-study-tools-copy">
        <b>学习记录与备份</b>
        <p>收藏和错题沿用本站云同步；私人笔记保存在当前浏览器。可导入原站导出的 JSON，迁移旧收藏、错题和笔记。</p>
      </div>
      <div className="prob-study-tools-actions">
        <GlassButton size="sm" type="button" onClick={exportBackup}>导出学习备份</GlassButton>
        <GlassButton material="tinted" size="sm" type="button" onClick={() => fileRef.current?.click()}>导入旧站 / 本站备份</GlassButton>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            void chooseFile(file);
          }}
        />
      </div>
      {status && <p className="prob-study-status" role="status">{status}</p>}
      {error && !plan && <p className="prob-study-error" role="alert">{error}</p>}

      <GlassDialog
        open={!!plan}
        onOpenChange={(next) => {
          if (!next) {
            setPlan(null);
            setError('');
          }
        }}
      >
        <GlassDialogContent className="prob-import-glass">
          <GlassDialogTitle>导入预览</GlassDialogTitle>
          <GlassDialogDescription>确认后才会写入学习记录，不会直接覆盖本机数据。</GlassDialogDescription>
          {plan && (
            <>
            <div className="prob-import-summary">
              <span>新增 <b>{plan.merge.added}</b></span>
              <span>更新 <b>{plan.merge.updated}</b></span>
              <span>冲突 <b>{plan.merge.conflicts.length}</b></span>
            </div>
            {plan.unknownQuestionIds.length > 0 && (
              <p className="prob-import-note">
                另有 {plan.unknownQuestionIds.length} 道题目的记录不在当前 181 道题中。记录会保留在备份账本里，不会丢弃；若题目以后加入题库，可继续识别。
              </p>
            )}
            {plan.merge.conflicts.length > 0 ? (
              <div className="prob-import-conflicts">
                <p>以下记录在不同设备上发生了并发修改，请逐项选择保留版本：</p>
                {plan.merge.conflicts.map(({ key, local, incoming }) => {
                  const title = questionTitles.get(local.questionId) ?? local.questionId;
                  return (
                    <fieldset className="prob-import-conflict" key={key}>
                      <legend>
                        {local.kind === 'note' ? '私人笔记' : local.kind === 'favorite' ? '收藏' : '错题'} · {title}
                      </legend>
                      <label>
                        <input
                          type="radio"
                          name={'conflict-' + key}
                          checked={choices[key] === 'local'}
                          onChange={() => setChoices((current) => ({ ...current, [key]: 'local' }))}
                        />
                        <span>保留本机：{recordLabel(local)}</span>
                      </label>
                      <label>
                        <input
                          type="radio"
                          name={'conflict-' + key}
                          checked={choices[key] === 'incoming'}
                          onChange={() => setChoices((current) => ({ ...current, [key]: 'incoming' }))}
                        />
                        <span>使用导入文件：{recordLabel(incoming)}</span>
                      </label>
                    </fieldset>
                  );
                })}
              </div>
            ) : (
              <p className="prob-import-note">没有需要手动选择的冲突，可以直接合并。</p>
            )}
            {error && <p className="prob-study-error" role="alert">{error}</p>}
            </>
          )}
          <GlassDialogFooter>
            <GlassDialogClose>取消</GlassDialogClose>
            <GlassButton material="tinted" size="sm" type="button" disabled={unresolved> 0 || pending === 0} onClick={apply}>
              {pending === 0 ? '记录已是最新' : '确认合并'}
            </GlassButton>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </section>
  );
}
