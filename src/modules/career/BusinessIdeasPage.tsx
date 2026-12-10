import React, { useMemo, useState } from 'react';
import { Archive, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  Select,
  SurfaceCard,
  Textarea,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import type { BusinessIdeaStatus } from '../../types';

export function BusinessIdeasPage() {
  const businessIdeas = usePersonalOSStore((s) => s.businessIdeas);
  const addBusinessIdea = usePersonalOSStore((s) => s.addBusinessIdea);
  const updateBusinessIdea = usePersonalOSStore((s) => s.updateBusinessIdea);
  const archiveItem = usePersonalOSStore((s) => s.archiveItem);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [potentialCustomers, setPotentialCustomers] = useState('');
  const [estimatedCosts, setEstimatedCosts] = useState('');
  const [revenueModel, setRevenueModel] = useState('');
  const [techText, setTechText] = useState('');
  const [status, setStatus] = useState<BusinessIdeaStatus>('concept');
  const [notes, setNotes] = useState('');

  const activeIdeas = useMemo(
    () => businessIdeas.filter((b) => !b.deleted && !b.archived),
    [businessIdeas]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addBusinessIdea({
      title: title.trim(),
      problem: problem.trim(),
      solution: solution.trim(),
      targetAudience: targetAudience.trim(),
      potentialCustomers: potentialCustomers.trim(),
      estimatedCosts: estimatedCosts.trim(),
      revenueModel: revenueModel.trim(),
      technologies: techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status,
      notes: notes.trim(),
    });
    setTitle('');
    setProblem('');
    setSolution('');
    setTargetAudience('');
    setPotentialCustomers('');
    setEstimatedCosts('');
    setRevenueModel('');
    setTechText('');
    setNotes('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Business Ideas"
        description="Document venture concepts with problem-solution fit, audience analysis, costs, and revenue models."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Idea
          </Button>
        }
      />

      {activeIdeas.length === 0 ? (
        <EmptyState
          title="No business ideas logged"
          description="Capture product concepts and evaluate monetization before committing build time."
          actionLabel="Add Business Idea"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {activeIdeas.map((idea) => (
            <SurfaceCard key={idea.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {idea.title}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Stack: {idea.technologies.join(' · ') || 'TBD'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Select
                    value={idea.status}
                    onChange={(e) =>
                      updateBusinessIdea(idea.id, { status: e.target.value as BusinessIdeaStatus })
                    }
                    className="w-auto py-1 text-xs"
                  >
                    <option value="concept">Concept</option>
                    <option value="validating">Validating</option>
                    <option value="prototyping">Prototyping</option>
                    <option value="building">Building</option>
                    <option value="paused">Paused</option>
                  </Select>
                  <button
                    type="button"
                    onClick={() => archiveItem('businessIdeas', idea.id, true)}
                    aria-label="Archive idea"
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => softDeleteItem('businessIdeas', idea.id)}
                    aria-label="Delete idea"
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
                <div>
                  <div className="font-medium text-[var(--text-primary)] mb-1">Problem</div>
                  <p className="text-[var(--text-secondary)]">{idea.problem}</p>
                </div>
                <div>
                  <div className="font-medium text-[var(--text-primary)] mb-1">Proposed Solution</div>
                  <p className="text-[var(--text-secondary)]">{idea.solution}</p>
                </div>
                <div>
                  <div className="font-medium text-[var(--text-primary)] mb-1">Target Audience</div>
                  <p className="text-[var(--text-secondary)]">{idea.targetAudience}</p>
                </div>
                <div>
                  <div className="font-medium text-[var(--text-primary)] mb-1">Revenue Model</div>
                  <p className="text-[var(--text-secondary)]">{idea.revenueModel}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>Estimated costs: {idea.estimatedCosts || '—'}</span>
                <span>Potential customers: {idea.potentialCustomers || '—'}</span>
              </div>

              {idea.notes && (
                <p className="text-xs text-[var(--text-muted)] italic">{idea.notes}</p>
              )}
            </SurfaceCard>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Evaluate Business Idea" maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <FieldLabel>Idea Title</FieldLabel>
              <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Development Status</FieldLabel>
              <Select value={status} onChange={(e) => setStatus(e.target.value as BusinessIdeaStatus)}>
                <option value="concept">Concept</option>
                <option value="validating">Validating</option>
                <option value="prototyping">Prototyping</option>
                <option value="building">Building</option>
                <option value="paused">Paused</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Problem</FieldLabel>
              <Textarea rows={2} value={problem} onChange={(e) => setProblem(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Proposed Solution</FieldLabel>
              <Textarea rows={2} value={solution} onChange={(e) => setSolution(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Target Audience</FieldLabel>
              <Input value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Potential Customers</FieldLabel>
              <Input value={potentialCustomers} onChange={(e) => setPotentialCustomers(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Estimated Costs</FieldLabel>
              <Input value={estimatedCosts} onChange={(e) => setEstimatedCosts(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Revenue Model</FieldLabel>
              <Input value={revenueModel} onChange={(e) => setRevenueModel(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel>Required Technologies (comma-separated)</FieldLabel>
            <Input value={techText} onChange={(e) => setTechText(e.target.value)} placeholder="React, FastAPI, PostgreSQL" />
          </div>
          <div>
            <FieldLabel>Evaluation Notes</FieldLabel>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Idea</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
