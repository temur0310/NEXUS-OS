import React, { useMemo, useState } from 'react';
import { Archive, Edit3, ExternalLink, Plus, Trash2 } from 'lucide-react';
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
import type { Project, ProjectStatus } from '../../types';
import { formatShortDate, offsetDateISO, todayISO } from '../../utils/format';

export function ProjectsPage() {
  const projects = usePersonalOSStore((s) => s.projects);
  const tasks = usePersonalOSStore((s) => s.tasks);
  const addProject = usePersonalOSStore((s) => s.addProject);
  const updateProject = usePersonalOSStore((s) => s.updateProject);
  const archiveItem = usePersonalOSStore((s) => s.archiveItem);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [startDate, setStartDate] = useState(todayISO());
  const [deadline, setDeadline] = useState(offsetDateISO(30));
  const [techText, setTechText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [progress, setProgress] = useState(25);
  const [notes, setNotes] = useState('');

  const visibleProjects = useMemo(
    () =>
      projects
        .filter((p) => !p.deleted)
        .filter((p) =>
          statusFilter === 'all'
            ? !p.archived
            : statusFilter === 'archived'
              ? p.archived || p.status === 'archived'
              : !p.archived && p.status === statusFilter
        ),
    [projects, statusFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setStatus('active');
    setStartDate(todayISO());
    setDeadline(offsetDateISO(30));
    setTechText('React, TypeScript, FastAPI');
    setGithubUrl('');
    setProgress(15);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setStatus(p.status);
    setStartDate(p.startDate);
    setDeadline(p.deadline);
    setTechText(p.techStack.join(', '));
    setGithubUrl(p.githubUrl);
    setProgress(p.progress);
    setNotes(p.notes);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const techStack = techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      status,
      startDate,
      deadline,
      techStack,
      githubUrl: githubUrl.trim(),
      progress: Number(progress),
      notes: notes.trim(),
      archived: status === 'archived',
    };

    if (editing) {
      updateProject(editing.id, payload);
    } else {
      addProject(payload);
    }
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Projects"
        description="Track software builds, engineering milestones, technology stacks, and deadlines."
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        }
      />

      <SegmentedControl<'all' | ProjectStatus>
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { value: 'all', label: 'Active Workspace' },
          { value: 'planning', label: 'Planning' },
          { value: 'active', label: 'Active' },
          { value: 'on_hold', label: 'On Hold' },
          { value: 'completed', label: 'Completed' },
          { value: 'archived', label: 'Archived' },
        ]}
      />

      {visibleProjects.length === 0 ? (
        <EmptyState
          title="No projects in this view"
          description="Create a project to organize tasks, milestones, and technical notes."
          actionLabel="Create Project"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleProjects.map((project) => {
            const linkedTasks = tasks.filter((t) => !t.deleted && t.projectId === project.id);
            const completedTasks = linkedTasks.filter((t) => t.status === 'completed').length;
            return (
              <SurfaceCard key={project.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                        {project.name}
                      </h2>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="capitalize text-[var(--accent)] font-medium">
                          {project.status.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatShortDate(project.startDate)} → {formatShortDate(project.deadline)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Open repository"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        aria-label="Edit project"
                        className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => archiveItem('projects', project.id, !project.archived)}
                        aria-label="Archive project"
                        className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => softDeleteItem('projects', project.id)}
                        aria-label="Delete project"
                        className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {project.description}
                  </p>

                  {project.notes && (
                    <p className="mt-3 text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-subtle)]">
                      {project.notes}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[var(--text-secondary)]">
                        Progress ·{' '}
                        <span className="font-mono tabular-nums">
                          {completedTasks}/{linkedTasks.length} linked tasks
                        </span>
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                        {project.progress}%
                      </span>
                    </div>
                    <ProgressBar
                      value={project.progress}
                      color={project.status === 'completed' ? 'var(--accent-secondary)' : 'var(--accent)'}
                    />
                  </div>

                  <div className="text-xs text-[var(--text-muted)] truncate">
                    Stack: <span className="text-[var(--text-secondary)]">{project.techStack.join(' · ')}</span>
                  </div>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'New Project'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Project Name</FieldLabel>
            <Input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Status</FieldLabel>
              <Select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Start Date</FieldLabel>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Deadline</FieldLabel>
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Technology Stack (comma-separated)</FieldLabel>
              <Input value={techText} onChange={(e) => setTechText(e.target.value)} />
            </div>
            <div>
              <FieldLabel>GitHub Repository URL</FieldLabel>
              <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
            </div>
          </div>
          <div>
            <FieldLabel>Completion Progress ({progress}%)</FieldLabel>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <FieldLabel>Project Notes</FieldLabel>
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Create Project'}</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
