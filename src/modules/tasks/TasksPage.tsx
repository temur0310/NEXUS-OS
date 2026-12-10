import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  SegmentedControl,
  Select,
  SurfaceCard,
  Textarea,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { useI18n } from '../../i18n/translations';
import type { Recurrence, Task, TaskPriority, TaskStatus } from '../../types';
import { formatShortDate, todayISO } from '../../utils/format';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  urgent: 'text-rose-500 dark:text-rose-400',
  high: 'text-amber-500 dark:text-amber-400',
  medium: 'text-[var(--accent)]',
  low: 'text-[var(--text-muted)]',
};

export function TasksPage() {
  const tasks = usePersonalOSStore((s) => s.tasks);
  const projects = usePersonalOSStore((s) => s.projects);
  const goals = usePersonalOSStore((s) => s.goals);
  const addTask = usePersonalOSStore((s) => s.addTask);
  const updateTask = usePersonalOSStore((s) => s.updateTask);
  const toggleTaskStatus = usePersonalOSStore((s) => s.toggleTaskStatus);
  const toggleSubtask = usePersonalOSStore((s) => s.toggleSubtask);
  const addSubtask = usePersonalOSStore((s) => s.addSubtask);
  const deleteSubtask = usePersonalOSStore((s) => s.deleteSubtask);
  const archiveItem = usePersonalOSStore((s) => s.archiveItem);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);
  const { t, appName } = useI18n();

  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState(todayISO());
  const [category, setCategory] = useState('Engineering');
  const [tagsText, setTagsText] = useState('');
  const [recurring, setRecurring] = useState<Recurrence>('none');
  const [projectId, setProjectId] = useState('');
  const [goalId, setGoalId] = useState('');

  const activeTasks = useMemo(() => tasks.filter((t) => !t.deleted && !t.archived), [tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeTasks
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .filter((t) => (priorityFilter === 'all' ? true : t.priority === priorityFilter))
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q))
          : true
      )
      .sort((a, b) => {
        if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (sortBy === 'createdAt') return b.createdAt.localeCompare(a.createdAt);
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [activeTasks, statusFilter, priorityFilter, sortBy, search]);

  const selectedTask = useMemo(
    () => activeTasks.find((t) => t.id === selectedTaskId) ?? null,
    [activeTasks, selectedTaskId]
  );

  const openCreate = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
    setDueDate(todayISO());
    setCategory('Engineering');
    setTagsText('');
    setRecurring('none');
    setProjectId('');
    setGoalId('');
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.dueDate);
    setCategory(task.category);
    setTagsText(task.tags.join(', '));
    setRecurring(task.recurring);
    setProjectId(task.projectId || '');
    setGoalId(task.goalId || '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        category: category.trim() || 'General',
        tags,
        recurring,
        projectId: projectId || undefined,
        goalId: goalId || undefined,
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        category: category.trim() || 'General',
        tags,
        subtasks: [],
        recurring,
        projectId: projectId || undefined,
        goalId: goalId || undefined,
      });
    }
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title={appName('tasks').title}
        description={t.tasksDesc}
        actions={
          <>
            <SegmentedControl<'list' | 'board'>
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'list', label: t.list },
                { value: 'board', label: t.kanbanBoard },
              ]}
            />
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" />
              {t.newTask}
            </Button>
          </>
        }
      />

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3">
        <SegmentedControl<'all' | TaskStatus>
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: `${t.all} (${activeTasks.length})` },
            { value: 'todo', label: `${t.todo} (${activeTasks.filter((item) => item.status === 'todo').length})` },
            {
              value: 'in_progress',
              label: `${t.inProgress} (${activeTasks.filter((item) => item.status === 'in_progress').length})`,
            },
            {
              value: 'completed',
              label: `${t.completed} (${activeTasks.filter((item) => item.status === 'completed').length})`,
            },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.filterTasksPlaceholder}
              className="pl-8 py-1.5 text-xs"
            />
          </div>
          <Select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="w-auto py-1.5 text-xs min-w-[140px]"
          >
            <option value="all">{t.allPriorities}</option>
            <option value="urgent">{t.urgent}</option>
            <option value="high">{t.high}</option>
            <option value="medium">{t.medium}</option>
            <option value="low">{t.low}</option>
          </Select>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'dueDate' | 'priority' | 'createdAt')}
            className="w-auto py-1.5 text-xs min-w-[140px]"
          >
            <option value="dueDate">{t.sortDueDate}</option>
            <option value="priority">{t.sortPriority}</option>
            <option value="createdAt">{t.sortNewest}</option>
          </Select>
        </div>
      </div>

      {/* Main Content: Kanban Board OR List + Detail Inspector */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {(
            [
              { key: 'todo', label: t.todo },
              { key: 'in_progress', label: t.inProgress },
              { key: 'completed', label: t.completed },
            ] as const
          ).map((col) => {
            const colTasks = filteredTasks.filter((item) => item.status === col.key);
            return (
              <SurfaceCard key={col.key} className="p-3.5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">{col.label}</span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5 min-h-[140px]">
                  {colTasks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[var(--text-muted)]">{t.noMatchingTasks}</p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setViewMode('list');
                              setSelectedTaskId(task.id);
                            }}
                            className="text-left text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            {task.title}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(task)}
                            aria-label={t.editTask}
                            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                          <span className={`capitalize font-medium ${PRIORITY_COLOR[task.priority]}`}>
                            {task.priority}
                          </span>
                          <span className="font-mono tabular-nums">{formatShortDate(task.dueDate)}</span>
                        </div>
                        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] gap-2">
                          <span className="text-[var(--text-muted)] truncate">{task.category}</span>
                          <select
                            aria-label={`Change status for ${task.title}`}
                            value={task.status}
                            onChange={(e) => toggleTaskStatus(task.id, e.target.value as TaskStatus)}
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-primary)',
                            }}
                            className="rounded px-2 py-0.5 border border-[var(--border-subtle)] text-[11px] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                          >
                            <option value="todo">{t.todo}</option>
                            <option value="in_progress">{t.inProgress}</option>
                            <option value="completed">{t.completed}</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={selectedTask ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {filteredTasks.length === 0 ? (
            <EmptyState
              title={t.noMatchingTasks}
              description={t.noMatchingTasksDesc}
              actionLabel={t.createTask}
              onAction={openCreate}
            />
          ) : (
            <SurfaceCard className="p-0 overflow-hidden">
              <div className="divide-y divide-[var(--border-subtle)]">
                {filteredTasks.map((task) => {
                  const done = task.status === 'completed';
                  const isSelected = task.id === selectedTaskId;
                  const proj = projects.find((p) => p.id === task.projectId);
                  return (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className={`flex items-start justify-between gap-3 px-4 py-3.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--accent-soft)]/45'
                          : 'hover:bg-[var(--bg-elevated)]/60'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskStatus(task.id);
                          }}
                          aria-label="Toggle task completion"
                          className="mt-0.5 shrink-0 cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--accent-secondary)]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[var(--text-muted)] hover:text-[var(--accent)]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium ${
                              done
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                            <span className={`font-medium capitalize ${PRIORITY_COLOR[task.priority]}`}>
                              {task.priority}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize">{task.status.replace('_', ' ')}</span>
                            <span aria-hidden="true">·</span>
                            <span>{task.category}</span>
                            {proj && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[var(--text-secondary)]">{proj.name}</span>
                              </>
                            )}
                            {task.recurring !== 'none' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="capitalize">Repeats {task.recurring}</span>
                              </>
                            )}
                            {task.subtasks.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] hidden sm:inline">
                          {formatShortDate(task.dueDate)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(task);
                          }}
                          aria-label="Edit task"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            archiveItem('tasks', task.id, true);
                            if (selectedTaskId === task.id) setSelectedTaskId(null);
                          }}
                          aria-label="Archive task"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            softDeleteItem('tasks', task.id);
                            if (selectedTaskId === task.id) setSelectedTaskId(null);
                          }}
                          aria-label="Move task to trash"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </SurfaceCard>
          )}
        </div>

        {/* Selected Task Inspector with Subtasks & History */}
        {selectedTask && (
          <SurfaceCard className="lg:col-span-5 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {selectedTask.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  <span className={`capitalize ${PRIORITY_COLOR[selectedTask.priority]}`}>
                    {selectedTask.priority} priority
                  </span>{' '}
                  · Due <span className="font-mono tabular-nums">{selectedTask.dueDate}</span>
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedTaskId(null)}>
                Close
              </Button>
            </div>

            {selectedTask.description && (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {selectedTask.description}
              </p>
            )}

            {/* Status Switcher */}
            <div>
              <FieldLabel>Status</FieldLabel>
              <SegmentedControl<TaskStatus>
                value={selectedTask.status}
                onChange={(next) => toggleTaskStatus(selectedTask.id, next)}
                options={[
                  { value: 'todo', label: 'Todo' },
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'completed', label: 'Completed' },
                ]}
              />
            </div>

            {/* Subtasks */}
            <div>
              <FieldLabel>Subtasks</FieldLabel>
              <div className="space-y-2">
                {selectedTask.subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 py-1 text-sm"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSubtask(selectedTask.id, st.id)}
                      className="flex items-center gap-2 text-left cursor-pointer min-w-0"
                    >
                      {st.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                      )}
                      <span
                        className={
                          st.completed
                            ? 'line-through text-[var(--text-muted)] truncate'
                            : 'text-[var(--text-primary)] truncate'
                        }
                      >
                        {st.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSubtask(selectedTask.id, st.id)}
                      className="text-xs text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSubtaskTitle.trim()) return;
                  addSubtask(selectedTask.id, newSubtaskTitle.trim());
                  setNewSubtaskTitle('');
                }}
                className="mt-2.5 flex gap-2"
              >
                <Input
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Add a subtask..."
                  className="text-xs py-1.5"
                />
                <Button type="submit" variant="secondary" size="sm">
                  Add
                </Button>
              </form>
            </div>

            {/* Tags & History */}
            {selectedTask.tags.length > 0 && (
              <div className="text-xs text-[var(--text-muted)]">
                Tags: <span className="text-[var(--text-secondary)]">{selectedTask.tags.join(' · ')}</span>
              </div>
            )}

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-2">
                <Clock className="w-3.5 h-3.5" />
                Task History
              </div>
              <div className="space-y-1.5">
                {selectedTask.history.map((h) => (
                  <div key={h.id} className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{h.action}</span>
                    <span className="font-mono tabular-nums">{h.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </SurfaceCard>
        )}
      </div>
      )}

      {/* Create/Edit Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? t.editTask : t.newTask}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Task Title</FieldLabel>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement JWT refresh rotation"
            />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deliverable details or acceptance criteria..."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Priority</FieldLabel>
              <Select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="low">{t.low}</option>
                <option value="medium">{t.medium}</option>
                <option value="high">{t.high}</option>
                <option value="urgent">{t.urgent}</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Status</FieldLabel>
              <Select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                <option value="todo">{t.todo}</option>
                <option value="in_progress">{t.inProgress}</option>
                <option value="completed">{t.completed}</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Due Date</FieldLabel>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Recurring</FieldLabel>
              <Select value={recurring} onChange={(e) => setRecurring(e.target.value as Recurrence)}>
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Tags (comma-separated)</FieldLabel>
              <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="api, sprint" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Linked Project</FieldLabel>
              <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">None</option>
                {projects
                  .filter((p) => !p.deleted)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </Select>
            </div>
            <div>
              <FieldLabel>Linked Goal</FieldLabel>
              <Select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
                <option value="">None</option>
                {goals
                  .filter((g) => !g.deleted)
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              {t.cancel}
            </Button>
            <Button type="submit">{editingTask ? t.saveChanges : t.createTask}</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
