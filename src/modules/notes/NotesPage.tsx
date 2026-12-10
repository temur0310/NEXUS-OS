import React, { useMemo, useState } from 'react';
import { Archive, Pin, Plus, Search, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  PageShell,
  SegmentedControl,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';

function renderSimpleMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n');
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={i} className="font-display text-sm font-semibold text-[var(--text-primary)] pt-1">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={i} className="font-display text-base font-semibold text-[var(--text-primary)] pt-2">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={i} className="font-display text-lg font-semibold text-[var(--text-primary)] pt-1">
              {trimmed.slice(2)}
            </h1>
          );
        }
        if (trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
          const text = trimmed.replace(/^(-|\d+\.)\s+/, '');
          const parts = text.split(/(\*\*.*?\*\*)/g);
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span className="text-[var(--accent)]">·</span>
              <span>
                {parts.map((part, idx) =>
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={idx} className="font-semibold text-[var(--text-primary)]">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    part
                  )
                )}
              </span>
            </div>
          );
        }
        const parts = trimmed.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, idx) =>
              part.startsWith('**') && part.endsWith('**') ? (
                <strong key={idx} className="font-semibold text-[var(--text-primary)]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                part
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function NotesPage() {
  const notes = usePersonalOSStore((s) => s.notes);
  const addNote = usePersonalOSStore((s) => s.addNote);
  const updateNote = usePersonalOSStore((s) => s.updateNote);
  const archiveItem = usePersonalOSStore((s) => s.archiveItem);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  const activeNotes = useMemo(
    () =>
      notes
        .filter((n) => !n.deleted && !n.archived)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt)),
    [notes]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(activeNotes.map((n) => n.category)))],
    [activeNotes]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeNotes
      .filter((n) => (categoryFilter === 'All' ? true : n.category === categoryFilter))
      .filter((n) =>
        q
          ? n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q))
          : true
      );
  }, [activeNotes, categoryFilter, search]);

  const [selectedId, setSelectedId] = useState<string | null>(activeNotes[0]?.id ?? null);
  const selected = activeNotes.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const handleNewNote = () => {
    const id = addNote({
      title: 'Untitled Note',
      content: '# Untitled Note\n\nStart writing here...',
      category: 'General',
      tags: [],
      pinned: false,
    });
    setSelectedId(id);
    setMode('edit');
  };

  return (
    <PageShell>
      <PageHeader
        title="Notes"
        description="Write structured Markdown notes with categories, pinning, search, and instant preview."
        actions={
          <Button onClick={handleNewNote}>
            <Plus className="w-4 h-4" />
            New Note
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Note List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="pl-8 text-xs py-2"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No notes found"
              description="Create a new Markdown note or clear your search filter."
              actionLabel="New Note"
              onAction={handleNewNote}
            />
          ) : (
            <SurfaceCard className="p-0 overflow-hidden divide-y divide-[var(--border-subtle)]">
              {filtered.map((note) => {
                const isSelected = selected?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[var(--accent-soft)]/45' : 'hover:bg-[var(--bg-elevated)]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {note.title}
                      </span>
                      {note.pinned && <Pin className="w-3 h-3 text-[var(--accent)] shrink-0" />}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {note.category} · <span className="font-mono tabular-nums">{note.updatedAt}</span>
                    </p>
                  </button>
                );
              })}
            </SurfaceCard>
          )}
        </div>

        {/* Markdown Editor / Preview */}
        <div className="lg:col-span-8">
          {selected ? (
            <SurfaceCard className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[var(--border-subtle)]">
                <input
                  value={selected.title}
                  onChange={(e) => updateNote(selected.id, { title: e.target.value })}
                  className="font-display text-lg font-semibold bg-transparent text-[var(--text-primary)] focus:outline-none w-full"
                  placeholder="Note title..."
                />
                <div className="flex items-center gap-2 shrink-0">
                  <SegmentedControl<'edit' | 'preview'>
                    value={mode}
                    onChange={setMode}
                    options={[
                      { value: 'edit', label: 'Write' },
                      { value: 'preview', label: 'Preview' },
                    ]}
                  />
                  <button
                    type="button"
                    onClick={() => updateNote(selected.id, { pinned: !selected.pinned })}
                    aria-label="Pin note"
                    className={`rounded-lg p-2 transition-colors cursor-pointer ${
                      selected.pinned
                        ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => archiveItem('notes', selected.id, true)}
                    aria-label="Archive note"
                    className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => softDeleteItem('notes', selected.id)}
                    aria-label="Delete note"
                    className="rounded-lg p-2 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={selected.category}
                  onChange={(e) => updateNote(selected.id, { category: e.target.value })}
                  placeholder="Category"
                  className="text-xs py-1.5"
                />
                <Input
                  value={selected.tags.join(', ')}
                  onChange={(e) =>
                    updateNote(selected.id, {
                      tags: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Tags (comma-separated)"
                  className="text-xs py-1.5"
                />
              </div>

              {mode === 'edit' ? (
                <textarea
                  rows={16}
                  value={selected.content}
                  onChange={(e) => updateNote(selected.id, { content: e.target.value })}
                  className="w-full rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              ) : (
                <div className="min-h-[340px] rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-5">
                  {renderSimpleMarkdown(selected.content)}
                </div>
              )}
            </SurfaceCard>
          ) : (
            <EmptyState
              title="Select or create a note"
              description="Keep meeting notes, plans, and daily reflections organized in Markdown."
              actionLabel="New Note"
              onAction={handleNewNote}
            />
          )}
        </div>
      </div>
    </PageShell>
  );
}
