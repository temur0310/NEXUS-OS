import React, { useMemo, useState } from 'react';
import { Archive, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  ProgressBar,
  SegmentedControl,
  Select,
  SurfaceCard,
  Textarea,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import type { GoalHorizon } from '../../types';
import { formatShortDate, generateId, offsetDateISO } from '../../utils/format';

export function GoalsPage() {
  const goals = usePersonalOSStore((s) => s.goals);
  const projects = usePersonalOSStore((s) => s.projects);
  const tasks = usePersonalOSStore((s) => s.tasks);
  const addGoal = usePersonalOSStore((s) => s.addGoal);
  const toggleMilestone = usePersonalOSStore((s) => s.toggleMilestone);
  const archiveItem = usePersonalOSStore((s) => s.archiveItem);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [horizonFilter, setHorizonFilter] = useState<'all' | GoalHorizon>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [horizon, setHorizon] = useState<GoalHorizon>('short_term');
  const [category, setCategory] = useState('Career');
  const [targetDate, setTargetDate] = useState(offsetDateISO(90));
  const [milestonesText, setMilestonesText] = useState('');

  const activeGoals = useMemo(
    () =>
      goals
        .filter((g) => !g.deleted && !g.archived)
        .filter((g) => (horizonFilter === 'all' ? true : g.horizon === horizonFilter)),
    [goals, horizonFilter]
  );

  const avgProgress = useMemo(() => {
    if (activeGoals.length === 0) return 0;
    return Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length);
  }, [activeGoals]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const milestones = milestonesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((mTitle) => ({ id: generateId(), title: mTitle, completed: false }));

    addGoal({
      title: title.trim(),
      description: description.trim(),
      horizon,
      category: category.trim() || 'Personal',
      targetDate,
      progress: 0,
      milestones,
      linkedProjectIds: [],
    });
    setTitle('');
    setDescription('');
    setMilestonesText('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Personal Goals"
        description="Define short-term and long-term targets connected directly to your projects, milestones, and tasks."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Goal
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl<'all' | GoalHorizon>
          value={horizonFilter}
          onChange={setHorizonFilter}
          options={[
            { value: 'all', label: 'All Goals' },
            { value: 'short_term', label: 'Short-Term' },
            { value: 'long_term', label: 'Long-Term' },
          ]}
        />
        <div className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
          {activeGoals.length} active goals · {avgProgress}% average completion
        </div>
      </div>

      {activeGoals.length === 0 ? (
        <EmptyState
          title="No goals yet"
          description="Set a measurable target with milestones to guide your weekly work."
          actionLabel="Create Goal"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {activeGoals.map((goal) => {
            const linkedProjects = projects.filter((p) => goal.linkedProjectIds.includes(p.id));
            const relatedTasks = tasks.filter((t) => !t.deleted && t.goalId === goal.id);
            return (
              <SurfaceCard key={goal.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {goal.title}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      <span>{goal.horizon === 'short_term' ? 'Short-term' : 'Long-term'}</span>
                      {' · '}
                      <span>{goal.category}</span>
                      {' · '}
                      <span className="font-mono tabular-nums">
                        Target {formatShortDate(goal.targetDate)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => archiveItem('goals', goal.id, true)}
                      aria-label="Archive goal"
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => softDeleteItem('goals', goal.id)}
                      aria-label="Delete goal"
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {goal.description}
                  </p>
                )}

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[var(--text-secondary)]">Overall Progress</span>
                    <span className="font-mono tabular-nums font-semibold text-[var(--accent-secondary)]">
                      {goal.progress}%
                    </span>
                  </div>
                  <ProgressBar value={goal.progress} color="var(--accent-secondary)" />
                </div>

                {goal.milestones.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Milestones</div>
                    {goal.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMilestone(goal.id, m.id)}
                        className="w-full flex items-center gap-2.5 text-left text-sm py-0.5 cursor-pointer group"
                      >
                        {m.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0" />
                        )}
                        <span
                          className={
                            m.completed
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text-primary)]'
                          }
                        >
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
                      {linkedProjects.length > 0
                        ? linkedProjects.map((p) => p.name).join(', ')
                        : 'None linked'}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {relatedTasks.filter((t) => t.status === 'completed').length}/{relatedTasks.length} tasks done
                  </span>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Goal">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel>Goal Title</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Horizon</FieldLabel>
              <Select value={horizon} onChange={(e) => setHorizon(e.target.value as GoalHorizon)}>
                <option value="short_term">Short-Term</option>
                <option value="long_term">Long-Term</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Target Date</FieldLabel>
              <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel>Milestones (one per line)</FieldLabel>
            <Textarea
              rows={4}
              value={milestonesText}
              onChange={(e) => setMilestonesText(e.target.value)}
              placeholder={'Complete architecture spec\nShip MVP release\nReview metrics'}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Goal</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
