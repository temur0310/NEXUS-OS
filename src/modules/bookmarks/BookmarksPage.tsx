import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, Search, Star, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  SegmentedControl,
  SurfaceCard,
  Textarea,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';

export function BookmarksPage() {
  const bookmarks = usePersonalOSStore((s) => s.bookmarks);
  const addBookmark = usePersonalOSStore((s) => s.addBookmark);
  const updateBookmark = usePersonalOSStore((s) => s.updateBookmark);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [view, setView] = useState<'all' | 'favorites'>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [tagsText, setTagsText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarks
      .filter((b) => !b.deleted)
      .filter((b) => (view === 'favorites' ? b.favorite : true))
      .filter((b) =>
        q
          ? b.title.toLowerCase().includes(q) ||
            b.description.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            b.tags.some((t) => t.toLowerCase().includes(q))
          : true
      );
  }, [bookmarks, view, search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const normalizedUrl = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    addBookmark({
      title: title.trim(),
      url: normalizedUrl,
      description: description.trim(),
      category: category.trim() || 'General',
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      favorite: false,
    });
    setTitle('');
    setUrl('');
    setDescription('');
    setTagsText('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Bookmarks"
        description="Save essential documentation, tools, articles, and reference URLs."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Save Bookmark
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl<'all' | 'favorites'>
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: 'All Bookmarks' },
            { value: 'favorites', label: 'Favorites' },
          ]}
        />
        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search URLs or tags..."
            className="pl-8 py-1.5 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No bookmarks found"
          description="Save high-signal links and tools to build your personal web library."
          actionLabel="Save Bookmark"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((bm) => (
            <SurfaceCard key={bm.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={bm.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-display text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{bm.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                  </a>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateBookmark(bm.id, { favorite: !bm.favorite })}
                      aria-label="Toggle favorite"
                      className={`rounded p-1 cursor-pointer ${
                        bm.favorite ? 'text-amber-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" fill={bm.favorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => softDeleteItem('bookmarks', bm.id)}
                      aria-label="Delete bookmark"
                      className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {bm.description}
                </p>
              </div>
              <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="truncate">
                  {bm.category}
                  {bm.tags.length > 0 ? ` · ${bm.tags.join(', ')}` : ''}
                </span>
                <span className="font-mono text-[11px] shrink-0">
                  {bm.url.replace(/^https?:\/\//, '').split('/')[0]}
                </span>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Save Bookmark">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Website Title</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel>URL</FieldLabel>
            <Input required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Tags (comma-separated)</FieldLabel>
              <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Bookmark</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
