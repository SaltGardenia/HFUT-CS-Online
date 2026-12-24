/** 机器视觉课程内容契约：12 讲章节完整、三个单元覆盖全部讲次、目录 id 与正文一致 */
import { describe, expect, it } from 'vitest';
import { mvSpec } from '../content/courses/mv';
import { courses } from '../courses/registry';

const ENTITY_RE = /&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/;

describe('机器视觉（大三上）', () => {
  it('注册表条目与课程数据一致', () => {
    const entry = courses.find((c) => c.base === mvSpec.base);
    expect(entry).toBeDefined();
    expect(entry!.name).toBe('机器视觉');
    expect(entry!.semester).toBe('大三上');
    expect(entry!.base).toBe('/mv');
    expect(entry!.ready).toBe(true);
  });

  it('12 讲按 deck1～deck12 排列，试题未收录', () => {
    expect(mvSpec.chapters).toHaveLength(12);
    expect(mvSpec.chapters.map((c) => c.id)).toEqual(
      Array.from({ length: 12 }, (_, i) => `deck${i + 1}`),
    );
    expect(mvSpec.papers).toHaveLength(0);
  });

  it('三个单元按课件路线覆盖全部讲次且不重复', () => {
    const units = mvSpec.units ?? [];
    expect(units.map((u) => u.label)).toEqual(['低级视觉', '中级视觉', '高级视觉']);
    const covered = units.flatMap((u) => u.chapters);
    expect(covered).toEqual(mvSpec.chapters.map((c) => c.id));
    expect(new Set(covered).size).toBe(12);
  });

  it('每讲有导语、目录与正文，目录 id 与 section 对应', () => {
    for (const ch of mvSpec.chapters) {
      expect(ch.lede.length, `${ch.id} lede`).toBeGreaterThan(20);
      expect(ch.toc.length, `${ch.id} toc`).toBeGreaterThan(0);
      expect(ch.sections.length, `${ch.id} sections`).toBeGreaterThan(0);
      const ids = new Set(ch.sections.map((s) => s.id));
      for (const t of ch.toc) expect(ids.has(t.id), `${ch.id} toc ${t.id}`).toBe(true);
      for (const s of ch.sections) {
        expect(s.blocks.length, `${ch.id}/${s.id}`).toBeGreaterThan(0);
        for (const b of s.blocks) {
          if (b.type === 'html') expect(b.html.trim().length, `${ch.id}/${s.id}`).toBeGreaterThan(10);
        }
      }
    }
  });

  it('纯文本字段不残留 HTML 实体', () => {
    const plain: string[] = [mvSpec.name];
    for (const ch of mvSpec.chapters) {
      plain.push(ch.title, ch.subtitle, ...ch.toc.map((t) => t.text), ...ch.sections.map((s) => s.heading));
    }
    expect(plain.filter((v) => ENTITY_RE.test(v))).toEqual([]);
  });
});
