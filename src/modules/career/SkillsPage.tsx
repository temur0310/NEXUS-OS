import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  ProgressBar,
  Select,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import type { SkillLevel } from '../../types';
import { generateId } from '../../utils/format';

export function SkillsPage() {
  const skills = usePersonalOSStore((s) => s.skills);
  const addSkill = usePersonalOSStore((s) => s.addSkill);
  const updateSkill = usePersonalOSStore((s) => s.updateSkill);
  const toggleSkillMilestone = usePersonalOSStore((s) => s.toggleSkillMilestone);
  const deleteSkill = usePersonalOSStore((s) => s.deleteSkill);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Backend');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [progress, setProgress] = useState(50);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(skills.map((s) => s.category)))],
    [skills]
  );

  const filtered = useMemo(
    () => (categoryFilter === 'All' ? skills : skills.filter((s) => s.category === categoryFilter)),
    [skills, categoryFilter]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSkill({
      name: name.trim(),
      category: category.trim() || 'Engineering',
      level,
      progress: Number(progress),
      resources:
        resourceTitle.trim() && resourceUrl.trim()
          ? [{ title: resourceTitle.trim(), url: resourceUrl.trim() }]
          : [],
      relatedProjects: [],
      milestones: milestoneTitle.trim()
        ? [{ id: generateId(), title: milestoneTitle.trim(), done: false }]
        : [],
    });
    setName('');
    setResourceTitle('');
    setResourceUrl('');
    setMilestoneTitle('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Skills & Career Roadmap"
        description="Track technical proficiency, learning milestones, reference courses, and applied projects."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Skill
          </Button>
        }
      />

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((skill) => (
          <SurfaceCard key={skill.id} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {skill.name}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {skill.category} · <span className="text-[var(--accent)]">{skill.level}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteSkill(skill.id)}
                aria-label="Delete skill"
                className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Mastery Progress</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {skill.progress}%
                </span>
              </div>
              <ProgressBar value={skill.progress} />
              <input
                type="range"
                min={0}
                max={100}
                aria-label={`Adjust ${skill.name} mastery progress`}
                value={skill.progress}
                onChange={(e) => updateSkill(skill.id, { progress: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] opacity-70 hover:opacity-100 transition-opacity"
              />
            </div>

            {skill.milestones.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Learning Milestones
                </span>
                {skill.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleSkillMilestone(skill.id, m.id)}
                    className="w-full flex items-center gap-2 text-left text-xs py-1 cursor-pointer"
                  >
                    {m.done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className={m.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                      {m.title}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>
                Projects:{' '}
                <span className="text-[var(--text-secondary)]">
                  {skill.relatedProjects.length > 0 ? skill.relatedProjects.join(', ') : '—'}
                </span>
              </span>
              {skill.resources[0] && (
                <a
                  href={skill.resources[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                >
                  {skill.resources[0].title}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </SurfaceCard>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Professional Skill">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Skill Name</FieldLabel>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Redis" />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Level</FieldLabel>
              <Select value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Progress ({progress}%)</FieldLabel>
              <Input
                type="number"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Next Learning Milestone</FieldLabel>
            <Input value={milestoneTitle} onChange={(e) => setMilestoneTitle(e.target.value)} placeholder="e.g. Implement pub/sub worker queue" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Resource Title (optional)</FieldLabel>
              <Input value={resourceTitle} onChange={(e) => setResourceTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Resource URL (optional)</FieldLabel>
              <Input value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Skill</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
