import { useCallback, useEffect, useState } from 'react';
import {
  ArchiveRestore,
  BellRing,
  Database,
  HardDrive,
  LayoutGrid,
  Monitor,
  Save,
} from 'lucide-react';
import { WALLPAPERS } from '../../config/desktopApps';
import {
  type BackupItem,
  createLocalBackup,
  getLocalDbInfo,
  isWindowsApp,
  listLocalBackups,
  type LocalDbInfo,
  restoreLocalBackup,
  saveToLocalDb,
  sendDesktopNotification,
} from '../../platform';
import { type IconSizeOption, useDesktopStore } from '../../store/useDesktopStore';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { useI18n } from '../../i18n/translations';
import { formatBytes } from '../../utils/format';
import { Button, FieldLabel, SegmentedControl, SurfaceCard } from '../ui/Primitives';

export function SystemSettings() {
  const wallpaper = useDesktopStore((s) => s.wallpaper);
  const iconSize = useDesktopStore((s) => s.iconSize);
  const dockMagnification = useDesktopStore((s) => s.dockMagnification);
  const showParticles = useDesktopStore((s) => s.showParticles);
  const reducedAnimations = useDesktopStore((s) => s.reducedAnimations);

  const setWallpaper = useDesktopStore((s) => s.setWallpaper);
  const setIconSize = useDesktopStore((s) => s.setIconSize);
  const setDockMagnification = useDesktopStore((s) => s.setDockMagnification);
  const setShowParticles = useDesktopStore((s) => s.setShowParticles);
  const setReducedAnimations = useDesktopStore((s) => s.setReducedAnimations);
  const arrangeIcons = useDesktopStore((s) => s.arrangeIcons);

  const addToast = usePersonalOSStore((s) => s.addToast);
  const requestConfirm = usePersonalOSStore((s) => s.requestConfirm);
  const { t } = useI18n();

  const [dbInfo, setDbInfo] = useState<LocalDbInfo | null>(null);
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [busy, setBusy] = useState(false);

  const windowsNative = isWindowsApp();

  const refreshDb = useCallback(async () => {
    if (!windowsNative) return;
    const [info, list] = await Promise.all([getLocalDbInfo(), listLocalBackups()]);
    setDbInfo(info);
    setBackups(list);
  }, [windowsNative]);

  useEffect(() => {
    void refreshDb();
  }, [refreshDb]);

  const handleSaveNow = async () => {
    setBusy(true);
    try {
      const count = await saveToLocalDb();
      await refreshDb();
      addToast({
        title: 'Saved to local SQLite',
        description: `${count} records stored in %LOCALAPPDATA%\\NEXUS OS\\nexus_os.db`,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to write local SQLite.',
        variant: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateBackup = async () => {
    setBusy(true);
    try {
      const created = await createLocalBackup();
      await refreshDb();
      if (created) {
        addToast({
          title: 'Local SQLite backup created',
          description: created.filename,
          variant: 'success',
        });
      }
    } catch (err) {
      addToast({
        title: 'Backup failed',
        description: err instanceof Error ? err.message : 'Could not create SQLite backup.',
        variant: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreBackup = (filename: string) => {
    requestConfirm({
      title: 'Restore SQLite Backup?',
      message: `Restoring "${filename}" saves a safety snapshot of your current database first, then loads the selected backup.`,
      confirmLabel: t.restore,
      onConfirm: () => {
        void (async () => {
          setBusy(true);
          try {
            const safety = await restoreLocalBackup(filename);
            await refreshDb();
            addToast({
              title: 'SQLite database restored',
              description: `Safety snapshot: ${safety}`,
              variant: 'success',
            });
          } catch (err) {
            addToast({
              title: 'Restore failed',
              description: err instanceof Error ? err.message : 'Backup verification failed.',
              variant: 'danger',
            });
          } finally {
            setBusy(false);
          }
        })();
      },
    });
  };

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t.desktopPrefsTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.desktopPrefsDesc}
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              arrangeIcons();
              addToast({ title: t.arrangeIcons, variant: 'success' });
            }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {t.resetIconLayout}
          </Button>
        </div>

        {/* Wallpaper Picker */}
        <div>
          <FieldLabel>{t.desktopWallpaper}</FieldLabel>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {WALLPAPERS.map((wp) => {
              const active = wp.id === wallpaper;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => setWallpaper(wp.id)}
                  className={`group text-left rounded-xl overflow-hidden border transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div
                    className="h-16 w-full relative overflow-hidden"
                    style={{ background: wp.fallbackCss }}
                  >
                    {wp.imageUrl && (
                      <img
                        src={wp.imageUrl}
                        alt={wp.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="px-2.5 py-2 bg-[var(--bg-secondary)]">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {wp.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Icon Size & Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">{t.desktopIconSize}</div>
              <div className="text-xs text-[var(--text-muted)]">{t.desktopIconSizeDesc}</div>
            </div>
            <SegmentedControl<IconSizeOption>
              value={iconSize}
              onChange={setIconSize}
              options={[
                { value: 'sm', label: t.small },
                { value: 'md', label: t.mediumSize },
                { value: 'lg', label: t.large },
              ]}
            />
          </div>

          <div className="space-y-2.5 text-sm">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[var(--text-secondary)]">{t.dockHoverScaling}</span>
              <input
                type="checkbox"
                checked={dockMagnification}
                onChange={(e) => setDockMagnification(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[var(--text-secondary)]">{t.ambientParticles}</span>
              <input
                type="checkbox"
                checked={showParticles}
                onChange={(e) => setShowParticles(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[var(--text-secondary)]">{t.reducedMotion}</span>
              <input
                type="checkbox"
                checked={reducedAnimations}
                onChange={(e) => setReducedAnimations(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4"
              />
            </label>
          </div>
        </div>
      </SurfaceCard>

      {/* Windows Local SQLite Storage & Backups */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/nexus_os_app_icon_1796540341046.jpg"
              alt="NEXUS OS Icon"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
            />
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {t.localDbTitle}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.localDbDesc}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              void sendDesktopNotification(
                'NEXUS OS',
                'Offline Windows desktop notifications are active.',
                (msg) => addToast({ title: t.testNotification, description: msg, variant: 'success' })
              )
            }
          >
            <BellRing className="w-3.5 h-3.5" />
            {t.testNotification}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Monitor className="w-3.5 h-3.5 text-[var(--accent)]" />
              {t.environment}
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-primary)]">
              {windowsNative ? 'Windows Native Desktop (.exe)' : 'Preview Mode (Local Storage)'}
            </div>
          </div>

          <div className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Database className="w-3.5 h-3.5 text-[var(--accent)]" />
              {t.databaseEngine}
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-primary)]">
              {dbInfo
                ? `SQLite WAL · ${dbInfo.record_count} (${formatBytes(dbInfo.db_size_bytes)})`
                : 'Embedded SQLite (Bundled)'}
            </div>
          </div>

          <div className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <HardDrive className="w-3.5 h-3.5 text-[var(--accent)]" />
              {t.dataDirectory}
            </div>
            <div className="mt-1 text-xs font-mono text-[var(--text-primary)] truncate">
              {dbInfo ? dbInfo.data_dir : '%LOCALAPPDATA%\\NEXUS OS'}
            </div>
          </div>
        </div>

        {windowsNative && (
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => void handleSaveNow()}>
                <Save className="w-3.5 h-3.5" />
                {t.saveSqliteNow}
              </Button>
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => void handleCreateBackup()}>
                <Database className="w-3.5 h-3.5" />
                {t.createLocalBackup}
              </Button>
            </div>

            {backups.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {t.savedBackups} ({backups.length})
                </div>
                <div className="max-h-40 overflow-y-auto divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)]">
                  {backups.slice(0, 8).map((b) => (
                    <div
                      key={b.filename}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[var(--text-primary)] truncate">
                          {b.filename}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {formatBytes(b.size_bytes)} · {new Date(b.created_unix * 1000).toLocaleString()}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => handleRestoreBackup(b.filename)}
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        {t.restore}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
