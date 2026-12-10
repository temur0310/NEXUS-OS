import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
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
import type { OpportunityStatus, OpportunityType } from '../../types';
import { formatCompactMoney, formatMoney, formatShortDate, offsetDateISO } from '../../utils/format';

const STAGES: { key: OpportunityStatus; label: string }[] = [
  { key: 'discovered', label: 'Discovered' },
  { key: 'researching', label: 'Researching' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'applied', label: 'Applied' },
  { key: 'interview', label: 'Interview' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'completed', label: 'Completed' },
];

export function OpportunitiesPage() {
  const opportunities = usePersonalOSStore((s) => s.opportunities);
  const addOpportunity = usePersonalOSStore((s) => s.addOpportunity);
  const moveOpportunityStatus = usePersonalOSStore((s) => s.moveOpportunityStatus);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);
  const currency = usePersonalOSStore((s) => s.settings.currency);

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [typeFilter, setTypeFilter] = useState<'all' | OpportunityType>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<OpportunityType>('freelance');
  const [description, setDescription] = useState('');
  const [potentialIncome, setPotentialIncome] = useState('');
  const [skillsText, setSkillsText] = useState('Python, FastAPI');
  const [requirements, setRequirements] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [deadline, setDeadline] = useState(offsetDateISO(14));
  const [status, setStatus] = useState<OpportunityStatus>('discovered');

  const activeOpps = useMemo(
    () =>
      opportunities
        .filter((o) => !o.deleted && !o.archived)
        .filter((o) => (typeFilter === 'all' ? true : o.type === typeFilter)),
    [opportunities, typeFilter]
  );

  const pipelineValue = useMemo(
    () =>
      activeOpps
        .filter((o) => o.status !== 'rejected')
        .reduce((sum, o) => sum + o.potentialIncome, 0),
    [activeOpps]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addOpportunity({
      title: title.trim(),
      type,
      description: description.trim(),
      potentialIncome: Math.max(0, Number(potentialIncome) || 0),
      requiredSkills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: requirements.trim(),
      applicationUrl: applicationUrl.trim(),
      deadline,
      status,
    });
    setTitle('');
    setDescription('');
    setPotentialIncome('');
    setRequirements('');
    setApplicationUrl('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Income Opportunities"
        description="Track job roles, freelance contracts, internships, client RFPs, and business leads from discovery to completion."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Opportunity
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl<'kanban' | 'list'>
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'kanban', label: 'Kanban Board' },
              { value: 'list', label: 'List View' },
            ]}
          />
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | OpportunityType)}
            className="w-auto py-1.5 text-xs"
          >
            <option value="all">All Categories</option>
            <option value="job">Job</option>
            <option value="freelance">Freelance</option>
            <option value="internship">Internship</option>
            <option value="client">Client Project</option>
            <option value="business">Business</option>
          </Select>
        </div>

        <div className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
          {activeOpps.length} leads · Potential pipeline:{' '}
          <span className="text-[var(--accent-secondary)] font-semibold">
            {formatMoney(pipelineValue, currency)}
          </span>
        </div>
      </div>

      {activeOpps.length === 0 ? (
        <EmptyState
          title="No income opportunities tracked"
          description="Add a job role, client contract, or freelance opportunity to track your pipeline."
          actionLabel="Add Opportunity"
          onAction={() => setModalOpen(true)}
        />
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-3">
          {STAGES.map((stage) => {
            const stageItems = activeOpps.filter((o) => o.status === stage.key);
            return (
              <div
                key={stage.key}
                className="w-[272px] shrink-0 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {stage.label}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {stageItems.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageItems.length === 0 ? (
                    <div className="py-6 text-center text-[11px] text-[var(--text-muted)]">
                      No leads
                    </div>
                  ) : (
                    stageItems.map((opp) => (
                      <div
                        key={opp.id}
                        className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                            {opp.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => softDeleteItem('opportunities', opp.id)}
                            aria-label="Delete opportunity"
                            className="text-[var(--text-muted)] hover:text-rose-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="capitalize text-[var(--text-muted)]">{opp.type}</span>
                          <span className="font-mono tabular-nums text-[var(--accent-secondary)] font-medium">
                            {formatCompactMoney(opp.potentialIncome, currency)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">
                          {opp.description}
                        </p>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {opp.requiredSkills.join(' · ')}
                        </div>
                        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                          <select
                            aria-label={`Move ${opp.title} stage`}
                            value={opp.status}
                            onChange={(e) =>
                              moveOpportunityStatus(opp.id, e.target.value as OpportunityStatus)
                            }
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-primary)',
                            }}
                            className="rounded px-2 py-0.5 border border-[var(--border-subtle)] text-[11px] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                          >
                            {STAGES.map((st) => (
                              <option key={st.key} value={st.key} className="bg-[var(--bg-card)]">
                                Move → {st.label}
                              </option>
                            ))}
                          </select>
                          {opp.applicationUrl && (
                            <a
                              href={opp.applicationUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label="Open application link"
                              className="text-[var(--text-muted)] hover:text-[var(--accent)]"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <SurfaceCard className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Opportunity</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Deadline</th>
                <th className="py-3 px-4 font-medium text-right">Potential Income</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {activeOpps.map((opp) => (
                <tr key={opp.id} className="hover:bg-[var(--bg-elevated)]/50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[var(--text-primary)]">{opp.title}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {opp.requiredSkills.join(' · ')}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs capitalize text-[var(--text-secondary)]">
                    {opp.type}
                  </td>
                  <td className="py-3 px-4">
                    <Select
                      value={opp.status}
                      onChange={(e) =>
                        moveOpportunityStatus(opp.id, e.target.value as OpportunityStatus)
                      }
                      className="w-auto py-1 text-xs"
                    >
                      {STAGES.map((st) => (
                        <option key={st.key} value={st.key}>
                          {st.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {formatShortDate(opp.deadline)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-sm tabular-nums text-[var(--accent-secondary)]">
                    {formatMoney(opp.potentialIncome, currency)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {opp.applicationUrl && (
                      <a
                        href={opp.applicationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => softDeleteItem('opportunities', opp.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SurfaceCard>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Income Opportunity">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Opportunity Title</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Type</FieldLabel>
              <Select value={type} onChange={(e) => setType(e.target.value as OpportunityType)}>
                <option value="job">Job</option>
                <option value="freelance">Freelance</option>
                <option value="internship">Internship</option>
                <option value="client">Client Project</option>
                <option value="business">Business</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Stage</FieldLabel>
              <Select value={status} onChange={(e) => setStatus(e.target.value as OpportunityStatus)}>
                {STAGES.map((st) => (
                  <option key={st.key} value={st.key}>
                    {st.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel>Potential Income (UZS)</FieldLabel>
              <Input
                type="number"
                min={0}
                value={potentialIncome}
                onChange={(e) => setPotentialIncome(e.target.value)}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Required Skills (comma-separated)</FieldLabel>
              <Input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Deadline</FieldLabel>
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel>Requirements</FieldLabel>
            <Input value={requirements} onChange={(e) => setRequirements(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Application URL (optional)</FieldLabel>
            <Input value={applicationUrl} onChange={(e) => setApplicationUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Opportunity</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
