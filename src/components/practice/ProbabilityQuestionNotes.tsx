import { useState } from 'react';
import { MathBlock } from './MathContent';
import './ProbabilityStudy.css';
import {
  deleteProbabilityNote,
  saveProbabilityNote,
  useProbabilityNotes,
  type ProbabilityNote,
} from '../../lib/probabilityStudy';
import { GlassButton } from '../liquid-glass';

function noteHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');
}

function dateLabel(value: string): string {
  return new Date(value).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** 概率论题卡的私人笔记：纯文本保存，展示时支持 LaTeX，不写入公共题库。 */
export default function ProbabilityQuestionNotes({ questionId }: { questionId: string }) {
  const notes = useProbabilityNotes(questionId);
  const [editing, setEditing] = useState<ProbabilityNote | null>(null);
  const [draft, setDraft] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [error, setError] = useState('');

  const add = () => {
    setEditing(null);
    setDraft('');
    setError('');
    setEditorOpen(true);
  };

  const edit = (note: ProbabilityNote) => {
    setEditing(note);
    setDraft(note.value ?? '');
    setError('');
    setEditorOpen(true);
  };

  const save = () => {
    try {
      saveProbabilityNote(questionId, draft, editing ?? undefined);
      setEditorOpen(false);
      setEditing(null);
      setDraft('');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '笔记保存失败。');
    }
  };

  const remove = (note: ProbabilityNote) => {
    try {
      deleteProbabilityNote(note);
      if (editing?.id === note.id) {
        setEditing(null);
        setEditorOpen(false);
      }
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '笔记删除失败。');
    }
  };

  return (
    <section className="prob-question-notes" aria-label="私人笔记">
      <div className="prob-notes-heading">
        <span>私人笔记{notes.length ? ' · ' + notes.length : ''}</span>
        <GlassButton size="sm" type="button" onClick={add}>添加笔记</GlassButton>
      </div>
      {notes.map((note) => (
        <article className="prob-note-item" key={note.id}>
          <MathBlock html={noteHtml(note.value ?? '')} enabled className="prob-note-body" />
          <div className="prob-note-actions">
            <time>{dateLabel(note.createdAt)}</time>
            <GlassButton size="sm" type="button" onClick={() => edit(note)}>编辑</GlassButton>
            <GlassButton size="sm" type="button" onClick={() => remove(note)}>删除</GlassButton>
          </div>
        </article>
      ))}
      {editorOpen && (
        <div className="prob-note-editor">
          <label>
            <span>{editing ? '编辑笔记' : '新建笔记'}</span>
            <textarea
              value={draft}
              rows={4}
              placeholder={'记录解题思路、易错点或补充公式。支持 LaTeX，例如 $P(A\\mid B)$'}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          {error && <p className="prob-study-error" role="alert">{error}</p>}
          <div className="prob-note-editor-actions">
            <GlassButton size="sm" type="button" onClick={() => { setEditorOpen(false); setError(''); }}>取消</GlassButton>
            <GlassButton material="tinted" size="sm" type="button" onClick={save} disabled={!draft.trim()}>保存笔记</GlassButton>
          </div>
        </div>
      )}
    </section>
  );
}
