import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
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
import type { KnowledgeType } from '../../types';

export function KnowledgePage() {
  const knowledge = usePersonalOSStore((s) => s.knowledge);
  const addKnowledge = usePersonalOSStore((s) => s.addKnowledge);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);
  const addToast = usePersonalOSStore((s) => s.addToast);

  const [typeFilter, setTypeFilter] = useState<'all' | KnowledgeType>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<KnowledgeType>('snippet');
  const [category, setCategory] = useState('Backend');
  const [content, setContent] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [language, setLanguage] = useState('python');
  const [docUrl, setDocUrl] = useState('');
  const [tagsText, setTagsText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return knowledge
      .filter((k) => !k.deleted && !k.archived)
      .filter((k) => (typeFilter === 'all' ? true : k.type === typeFilter))
      .filter((k) =>
        q
          ? k.title.toLowerCase().includes(q) ||
            k.content.toLowerCase().includes(q) ||
            k.category.toLowerCase().includes(q) ||
            k.tags.some((t) => t.toLowerCase().includes(q))
          : true
      );
  }, [knowledge, typeFilter, search]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      addToast({ title: 'Snippet copied to clipboard', variant: 'success' });
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      addToast({ title: 'Unable to copy automatically', variant: 'warning' });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addKnowledge({
      title: title.trim(),
      type,
      category: category.trim() || 'General',
      content: content.trim(),
      codeSnippet: codeSnippet.trim() || undefined,
      language: codeSnippet.trim() ? language : undefined,
      docUrl: docUrl.trim() || undefined,
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setTitle('');
    setContent('');
    setCodeSnippet('');
    setDocUrl('');
    setTagsText('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Knowledge Base"
        description="Store reusable code snippets, technical references, architecture patterns, and documentation links."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Entry
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl<'all' | KnowledgeType>
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'snippet', label: 'Code Snippets' },
            { value: 'programming', label: 'Programming' },
            { value: 'learning', label: 'Learning' },
            { value: 'reference', label: 'References' },
            { value: 'documentation', label: 'Docs' },
          ]}
        />
        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search knowledge..."
            className="pl-8 py-1.5 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No knowledge entries match"
          description="Save code patterns, SQL queries, or learning summaries for quick recall."
          actionLabel="Add Knowledge Entry"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((entry) => (
            <SurfaceCard key={entry.id} className="space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {entry.title}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      <span className="capitalize text-[var(--accent)] font-medium">{entry.type}</span>
                      {' · '}
                      <span>{entry.category}</span>
                      {' · '}
                      <span className="font-mono tabular-nums">{entry.updatedAt}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {entry.docUrl && (
                      <a
                        href={entry.docUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open documentation"
                        className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => softDeleteItem('knowledge', entry.id)}
                      aria-label="Move to trash"
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {entry.content}
                </p>

                {entry.codeSnippet && (
                  <div className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                      <span className="font-mono">{entry.language || 'code'}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry.id, entry.codeSnippet!)}
                        className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="w-3 h-3 text-[var(--accent-secondary)]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3 text-xs font-mono overflow-x-auto text-[var(--text-primary)] leading-relaxed">
                      <code>{entry.codeSnippet}</code>
                    </pre>
                  </div>
                )}
              </div>

              {entry.tags.length > 0 && (
                <div className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                  {entry.tags.join(' · ')}
                </div>
              )}
            </SurfaceCard>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Knowledge Entry">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Title</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Type</FieldLabel>
              <Select value={type} onChange={(e) => setType(e.target.value as KnowledgeType)}>
                <option value="snippet">Code Snippet</option>
                <option value="programming">Programming Note</option>
                <option value="learning">Learning Material</option>
                <option value="documentation">Documentation Link</option>
                <option value="reference">Technical Reference</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel>Summary / Notes</FieldLabel>
            <Textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <FieldLabel>Code Language</FieldLabel>
              <Input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="python" />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Documentation URL (optional)</FieldLabel>
              <Input value={docUrl} onChange={(e) => setDocUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div>
            <FieldLabel>Code Snippet (optional)</FieldLabel>
            <Textarea
              rows={5}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              className="font-mono text-xs"
              placeholder="Paste reusable code..."
            />
          </div>
          <div>
            <FieldLabel>Tags (comma-separated)</FieldLabel>
            <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="fastapi, sql" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Entry</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
