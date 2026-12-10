import { invoke, isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { usePersonalOSStore } from '../store/usePersonalOSStore';

const DB_COLLECTIONS = [
  'tasks',
  'projects',
  'goals',
  'calendarEvents',
  'notes',
  'knowledge',
  'habits',
  'bookmarks',
  'income',
  'expenses',
  'budgetLimits',
  'distributionRules',
  'distributionHistory',
  'savingsGoals',
  'opportunities',
  'skills',
  'businessIdeas',
  'notifications',
  'files',
] as const;

export interface LocalDbInfo {
  data_dir: string;
  db_path: string;
  files_dir: string;
  backups_dir: string;
  record_count: number;
  db_size_bytes: number;
}

export interface BackupItem {
  filename: string;
  size_bytes: number;
  created_unix: number;
}

export interface SavedLocalFile {
  id: string;
  name: string;
  folder: string;
  category: string;
  size_bytes: number;
  mime_type: string;
  uploaded_at: string;
}

interface WorkspaceLoadOutput {
  collections: Record<string, unknown[]>;
  settings: Record<string, unknown> | null;
  record_count: number;
}

export function isWindowsApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return isTauri();
  } catch {
    return Boolean((window as unknown as Record<string, unknown>).__TAURI_INTERNALS__);
  }
}

// --- Native Windows Frameless Window Controls ---

export async function minimizeNativeWindow(): Promise<void> {
  if (!isWindowsApp()) return;
  try {
    await getCurrentWindow().minimize();
  } catch {
    // Ignore outside Tauri
  }
}

export async function toggleMaximizeNativeWindow(): Promise<boolean> {
  if (!isWindowsApp()) return false;
  try {
    const win = getCurrentWindow();
    await win.toggleMaximize();
    return await win.isMaximized();
  } catch {
    return false;
  }
}

export async function isNativeWindowMaximized(): Promise<boolean> {
  if (!isWindowsApp()) return false;
  try {
    return await getCurrentWindow().isMaximized();
  } catch {
    return false;
  }
}

export async function closeNativeWindow(): Promise<void> {
  if (!isWindowsApp()) return;
  try {
    await getCurrentWindow().close();
  } catch {
    // Ignore outside Tauri
  }
}

export async function startNativeWindowDrag(): Promise<void> {
  if (!isWindowsApp()) return;
  try {
    await getCurrentWindow().startDragging();
  } catch {
    // Ignore outside Tauri
  }
}

// --- Embedded Local SQLite Database (%LOCALAPPDATA%\NEXUS OS\nexus_os.db) ---

let autoSyncUnsub: (() => void) | null = null;
let autoSyncTimer: ReturnType<typeof setTimeout> | null = null;
let suppressPush = false;

export async function getLocalDbInfo(): Promise<LocalDbInfo | null> {
  if (!isWindowsApp()) return null;
  try {
    return await invoke<LocalDbInfo>('db_info');
  } catch {
    return null;
  }
}

export async function saveToLocalDb(): Promise<number> {
  if (!isWindowsApp()) return 0;
  const state = usePersonalOSStore.getState();
  const collections: Record<string, unknown[]> = {};
  for (const key of DB_COLLECTIONS) {
    collections[key] = state[key] as unknown[];
  }
  return invoke<number>('db_save_workspace', {
    input: {
      collections,
      settings: state.settings,
    },
  });
}

export async function hydrateFromLocalDb(): Promise<number> {
  if (!isWindowsApp()) return 0;
  const data = await invoke<WorkspaceLoadOutput>('db_load_workspace');

  if (data.record_count === 0) {
    return saveToLocalDb();
  }

  const patch: Record<string, unknown> = {};
  for (const key of DB_COLLECTIONS) {
    const rows = data.collections?.[key];
    if (Array.isArray(rows)) {
      patch[key] = rows;
    }
  }
  if (data.settings && Object.keys(data.settings).length > 0) {
    patch.settings = {
      ...usePersonalOSStore.getState().settings,
      ...data.settings,
    };
  }

  suppressPush = true;
  usePersonalOSStore.setState(patch);
  setTimeout(() => {
    suppressPush = false;
  }, 100);

  return data.record_count;
}

export function startLocalDbAutoSync(): () => void {
  if (!isWindowsApp()) return () => {};
  if (autoSyncUnsub) return autoSyncUnsub;

  autoSyncUnsub = usePersonalOSStore.subscribe(() => {
    if (suppressPush) return;
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      void saveToLocalDb().catch(() => {});
    }, 600);
  });

  return () => {
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncUnsub?.();
    autoSyncUnsub = null;
  };
}

export async function createLocalBackup(): Promise<BackupItem | null> {
  if (!isWindowsApp()) return null;
  await saveToLocalDb();
  return invoke<BackupItem>('db_create_backup');
}

export async function listLocalBackups(): Promise<BackupItem[]> {
  if (!isWindowsApp()) return [];
  try {
    return await invoke<BackupItem[]>('db_list_backups');
  } catch {
    return [];
  }
}

export async function restoreLocalBackup(filename: string): Promise<string> {
  const safety = await invoke<string>('db_restore_backup', { filename });
  await hydrateFromLocalDb();
  return safety;
}

// --- Persistent Local File Storage (%LOCALAPPDATA%\NEXUS OS\files\) ---

export async function saveFileToLocalDisk(
  file: File,
  folder: string,
  category: string
): Promise<SavedLocalFile> {
  const buffer = await file.arrayBuffer();
  const bytes = Array.from(new Uint8Array(buffer));
  return invoke<SavedLocalFile>('file_save_local', {
    name: file.name,
    folder,
    category,
    mimeType: file.type || 'application/octet-stream',
    bytes,
  });
}

export async function downloadFileFromLocalDisk(fileId: string): Promise<void> {
  const [name, mimeType, bytes] = await invoke<[string, string, number[]]>('file_read_local', {
    fileId,
  });
  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportBlobFile(
  filename: string,
  content: string,
  mimeType = 'application/json'
): void {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Windows Desktop Notification ---

export async function sendDesktopNotification(
  title: string,
  body: string,
  onFallback?: (msg: string) => void
): Promise<void> {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      let granted = Notification.permission === 'granted';
      if (!granted && Notification.permission !== 'denied') {
        granted = (await Notification.requestPermission()) === 'granted';
      }
      if (granted) {
        new Notification(title, {
          body,
          icon: '/src/assets/images/nexus_os_app_icon_1796540341046.jpg',
        });
        onFallback?.(`${title}: ${body}`);
        return;
      }
    } catch {
      // Fall through to in-app toast
    }
  }
  onFallback?.(`${title}: ${body}`);
}
