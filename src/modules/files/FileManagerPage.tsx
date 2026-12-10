import React, { useMemo, useRef, useState } from 'react';
import { Download, FileText, Folder, Plus, Search, Trash2, Upload } from 'lucide-react';
import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  PageShell,
  Select,
  SurfaceCard,
} from '../../components/ui/Primitives';
import {
  downloadFileFromLocalDisk,
  exportBlobFile,
  isWindowsApp,
  saveFileToLocalDisk,
} from '../../platform';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import type { FileItem } from '../../types';
import { formatBytes } from '../../utils/format';

const ALLOWED_MAX_BYTES = 10 * 1024 * 1024; // 10 MB client validation

export function FileManagerPage() {
  const files = usePersonalOSStore((s) => s.files);
  const addFile = usePersonalOSStore((s) => s.addFile);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);
  const addToast = usePersonalOSStore((s) => s.addToast);

  const [selectedFolder, setSelectedFolder] = useState('All');
  const [search, setSearch] = useState('');
  const [uploadFolder, setUploadFolder] = useState('Documents');
  const [uploadCategory, setUploadCategory] = useState<FileItem['category']>('Documents');
  const [customFolders, setCustomFolders] = useState<string[]>([
    'Projects',
    'Finance',
    'Design',
    'Snippets',
    'Documents',
  ]);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFiles = useMemo(() => files.filter((f) => !f.deleted), [files]);

  const folders = useMemo(() => {
    const existing = activeFiles.map((f) => f.folder);
    return ['All', ...Array.from(new Set([...customFolders, ...existing]))];
  }, [activeFiles, customFolders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeFiles
      .filter((f) => (selectedFolder === 'All' ? true : f.folder === selectedFolder))
      .filter((f) =>
        q ? f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q) : true
      );
  }, [activeFiles, selectedFolder, search]);

  const totalSize = useMemo(
    () => activeFiles.reduce((sum, f) => sum + f.sizeBytes, 0),
    [activeFiles]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > ALLOWED_MAX_BYTES) {
      addToast({
        title: 'File exceeds 10 MB limit',
        description: 'Choose a smaller file for local storage.',
        variant: 'danger',
      });
      e.target.value = '';
      return;
    }

    const targetFolder = selectedFolder === 'All' ? uploadFolder : selectedFolder;

    if (isWindowsApp()) {
      try {
        const saved = await saveFileToLocalDisk(selected, targetFolder, uploadCategory);
        addFile({
          name: saved.name,
          folder: saved.folder,
          category: saved.category as FileItem['category'],
          sizeBytes: saved.size_bytes,
          mimeType: saved.mime_type,
          dataUrl: `nexus-local://${saved.id}`,
        });
        addToast({
          title: 'Saved locally on Windows disk',
          description: saved.name,
          variant: 'success',
        });
        e.target.value = '';
        return;
      } catch (err) {
        addToast({
          title: 'Local disk save failed',
          description: err instanceof Error ? err.message : 'Falling back to workspace storage.',
          variant: 'warning',
        });
      }
    }

    const reader = new FileReader();
    reader.onload = () => {
      addFile({
        name: selected.name,
        folder: targetFolder,
        category: uploadCategory,
        sizeBytes: selected.size,
        mimeType: selected.type || 'application/octet-stream',
        dataUrl: typeof reader.result === 'string' && selected.size < 1_500_000 ? reader.result : undefined,
      });
    };
    reader.readAsDataURL(selected);
    e.target.value = '';
  };

  const handleDownload = async (file: FileItem) => {
    if (file.dataUrl?.startsWith('nexus-local://')) {
      const fileId = file.dataUrl.replace('nexus-local://', '');
      try {
        await downloadFileFromLocalDisk(fileId);
        addToast({ title: 'Local file opened', description: file.name, variant: 'success' });
      } catch (err) {
        addToast({
          title: 'Local file missing',
          description:
            err instanceof Error ? err.message : 'File not found in %LOCALAPPDATA%\\NEXUS OS\\files\\.',
          variant: 'danger',
        });
      }
      return;
    }

    if (file.dataUrl) {
      const a = document.createElement('a');
      a.href = file.dataUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      addToast({ title: 'Download started', description: file.name, variant: 'success' });
      return;
    }

    const content = `NEXUS OS File Record\nName: ${file.name}\nFolder: ${file.folder}\nUploaded: ${file.uploadedAt}\n`;
    exportBlobFile(file.name, content, 'text/plain;charset=utf-8');
    addToast({ title: 'File exported', description: file.name, variant: 'success' });
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newFolderName.trim();
    if (!cleaned || customFolders.includes(cleaned)) return;
    setCustomFolders((prev) => [...prev, cleaned]);
    setSelectedFolder(cleaned);
    setNewFolderName('');
    addToast({ title: 'Folder created', description: cleaned });
  };

  return (
    <PageShell>
      <PageHeader
        title="File Manager"
        description="Organize project specs, financial exports, code templates, and uploaded personal documents."
        actions={
          <div className="flex items-center gap-2">
            <Select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as FileItem['category'])}
              className="w-auto py-1.5 text-xs"
            >
              <option value="Documents">Documents</option>
              <option value="Finance">Finance</option>
              <option value="Design">Design</option>
              <option value="Code">Code</option>
              <option value="Media">Media</option>
            </Select>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4" />
              Upload File
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Folders Sidebar */}
        <SurfaceCard className="lg:col-span-3 space-y-4">
          <div className="text-xs font-medium text-[var(--text-secondary)]">Folders</div>
          <div className="space-y-1">
            {folders.map((folder) => {
              const count =
                folder === 'All'
                  ? activeFiles.length
                  : activeFiles.filter((f) => f.folder === folder).length;
              const active = selectedFolder === folder;
              return (
                <button
                  key={folder}
                  type="button"
                  onClick={() => {
                    setSelectedFolder(folder);
                    if (folder !== 'All') setUploadFolder(folder);
                  }}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Folder className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{folder}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreateFolder} className="pt-3 border-t border-[var(--border-subtle)] flex gap-1.5">
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder..."
              className="text-xs py-1.5"
            />
            <Button type="submit" size="sm" variant="secondary" aria-label="Create folder">
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </form>

          <div className="pt-2 text-xs text-[var(--text-muted)] font-mono tabular-nums">
            {activeFiles.length} files · {formatBytes(totalSize)} total
          </div>
        </SurfaceCard>

        {/* Files Table */}
        <div className="lg:col-span-9 space-y-3">
          <div className="relative sm:w-72">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="pl-8 py-1.5 text-xs"
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="Folder is empty"
              description="Upload a document or switch folders to view your stored files."
              actionLabel="Upload File"
              onAction={() => fileInputRef.current?.click()}
            />
          ) : (
            <SurfaceCard className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                    <th className="py-3 px-4 font-medium">File Name</th>
                    <th className="py-3 px-4 font-medium">Folder</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium text-right">Size</th>
                    <th className="py-3 px-4 font-medium text-right">Uploaded</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                  {filtered.map((file) => (
                    <tr key={file.id} className="hover:bg-[var(--bg-elevated)]/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-[var(--accent)] shrink-0" />
                          <span className="truncate max-w-[260px]">{file.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{file.folder}</td>
                      <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{file.category}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                        {formatBytes(file.sizeBytes)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[var(--text-muted)]">
                        {file.uploadedAt}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDownload(file)}
                          aria-label="Download file"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer mr-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => softDeleteItem('files', file.id)}
                          aria-label="Move file to trash"
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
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
        </div>
      </div>
    </PageShell>
  );
}
