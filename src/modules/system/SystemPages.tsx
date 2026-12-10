import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Download, RotateCcw, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  PageHeader,
  PageShell,
  SegmentedControl,
  Select,
  SurfaceCard,
} from '../../components/ui/Primitives';
import {
  type SoftDeletableCollection,
  usePersonalOSStore,
} from '../../store/usePersonalOSStore';
import type { AccentKey, CurrencyCode, NotificationType } from '../../types';
import { exportBlobFile } from '../../platform';
import { useI18n } from '../../i18n/translations';
import { ACCENT_PRESETS, applyThemeToDocument } from '../../utils/format';
import { SystemSettings } from '../../components/os/SystemSettings';

export function NotificationsPage() {
  const navigate = useNavigate();
  const notifications = usePersonalOSStore((s) => s.notifications);
  const markNotificationRead = usePersonalOSStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = usePersonalOSStore((s) => s.markAllNotificationsRead);
  const clearNotifications = usePersonalOSStore((s) => s.clearNotifications);

  const [filter, setFilter] = useState<'all' | NotificationType>('all');
  const filtered = notifications.filter((n) => (filter === 'all' ? true : n.type === filter));

  return (
    <PageShell>
      <PageHeader
        title="Notifications"
        description="Task reminders, approaching deadlines, calendar alerts, and savings milestones."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
              <Check className="w-3.5 h-3.5" />
              Mark All Read
            </Button>
            <Button variant="ghost" size="sm" onClick={clearNotifications}>
              Clear History
            </Button>
          </>
        }
      />

      <SegmentedControl<'all' | NotificationType>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All' },
          { value: 'task', label: 'Tasks' },
          { value: 'deadline', label: 'Deadlines' },
          { value: 'calendar', label: 'Calendar' },
          { value: 'savings', label: 'Savings' },
          { value: 'system', label: 'System' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are completely caught up across all workspace reminders."
        />
      ) : (
        <SurfaceCard className="p-0 overflow-hidden divide-y divide-[var(--border-subtle)]">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                if (n.link) navigate(n.link);
              }}
              className={`px-5 py-4 flex items-start justify-between gap-4 cursor-pointer transition-colors hover:bg-[var(--bg-elevated)]/60 ${
                !n.read ? 'bg-[var(--accent-soft)]/30' : ''
              }`}
            >
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{n.title}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{n.message}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)] capitalize">
                  {n.type} · {n.read ? 'Read' : 'Unread'}
                </p>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)] shrink-0">
                {n.timestamp}
              </span>
            </div>
          ))}
        </SurfaceCard>
      )}
    </PageShell>
  );
}

interface UnifiedRecord {
  collection: SoftDeletableCollection;
  collectionLabel: string;
  id: string;
  title: string;
  meta: string;
}

export function ArchivePage() {
  const store = usePersonalOSStore();
  const archivedItems = useMemo<UnifiedRecord[]>(() => {
    const list: UnifiedRecord[] = [];
    store.tasks
      .filter((t) => t.archived && !t.deleted)
      .forEach((t) =>
        list.push({ collection: 'tasks', collectionLabel: 'Task', id: t.id, title: t.title, meta: t.category })
      );
    store.projects
      .filter((p) => p.archived && !p.deleted)
      .forEach((p) =>
        list.push({ collection: 'projects', collectionLabel: 'Project', id: p.id, title: p.name, meta: p.status })
      );
    store.goals
      .filter((g) => g.archived && !g.deleted)
      .forEach((g) =>
        list.push({ collection: 'goals', collectionLabel: 'Goal', id: g.id, title: g.title, meta: g.category })
      );
    store.notes
      .filter((n) => n.archived && !n.deleted)
      .forEach((n) =>
        list.push({ collection: 'notes', collectionLabel: 'Note', id: n.id, title: n.title, meta: n.category })
      );
    store.businessIdeas
      .filter((b) => b.archived && !b.deleted)
      .forEach((b) =>
        list.push({
          collection: 'businessIdeas',
          collectionLabel: 'Business Idea',
          id: b.id,
          title: b.title,
          meta: b.status,
        })
      );
    return list;
  }, [store.tasks, store.projects, store.goals, store.notes, store.businessIdeas]);

  return (
    <PageShell>
      <PageHeader
        title="Archive"
        description="Reference completed or shelved items without cluttering your active workspace."
      />
      {archivedItems.length === 0 ? (
        <EmptyState
          title="Archive is empty"
          description="Items you archive from Tasks, Projects, Goals, Notes, or Business Ideas appear here."
        />
      ) : (
        <SurfaceCard className="p-0 overflow-hidden divide-y divide-[var(--border-subtle)]">
          {archivedItems.map((item) => (
            <div key={`${item.collection}-${item.id}`} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{item.title}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {item.collectionLabel} · {item.meta}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => store.archiveItem(item.collection, item.id, false)}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => store.softDeleteItem(item.collection, item.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </SurfaceCard>
      )}
    </PageShell>
  );
}

export function TrashPage() {
  const store = usePersonalOSStore();
  const trashedItems = useMemo<UnifiedRecord[]>(() => {
    const list: UnifiedRecord[] = [];
    store.tasks
      .filter((t) => t.deleted)
      .forEach((t) =>
        list.push({ collection: 'tasks', collectionLabel: 'Task', id: t.id, title: t.title, meta: t.deletedAt || '' })
      );
    store.projects
      .filter((p) => p.deleted)
      .forEach((p) =>
        list.push({ collection: 'projects', collectionLabel: 'Project', id: p.id, title: p.name, meta: p.deletedAt || '' })
      );
    store.goals
      .filter((g) => g.deleted)
      .forEach((g) =>
        list.push({ collection: 'goals', collectionLabel: 'Goal', id: g.id, title: g.title, meta: g.deletedAt || '' })
      );
    store.notes
      .filter((n) => n.deleted)
      .forEach((n) =>
        list.push({ collection: 'notes', collectionLabel: 'Note', id: n.id, title: n.title, meta: n.deletedAt || '' })
      );
    store.knowledge
      .filter((k) => k.deleted)
      .forEach((k) =>
        list.push({ collection: 'knowledge', collectionLabel: 'Knowledge', id: k.id, title: k.title, meta: k.deletedAt || '' })
      );
    store.habits
      .filter((h) => h.deleted)
      .forEach((h) =>
        list.push({ collection: 'habits', collectionLabel: 'Habit', id: h.id, title: h.name, meta: h.deletedAt || '' })
      );
    store.bookmarks
      .filter((b) => b.deleted)
      .forEach((b) =>
        list.push({ collection: 'bookmarks', collectionLabel: 'Bookmark', id: b.id, title: b.title, meta: b.deletedAt || '' })
      );
    store.opportunities
      .filter((o) => o.deleted)
      .forEach((o) =>
        list.push({
          collection: 'opportunities',
          collectionLabel: 'Opportunity',
          id: o.id,
          title: o.title,
          meta: o.deletedAt || '',
        })
      );
    store.businessIdeas
      .filter((b) => b.deleted)
      .forEach((b) =>
        list.push({
          collection: 'businessIdeas',
          collectionLabel: 'Business Idea',
          id: b.id,
          title: b.title,
          meta: b.deletedAt || '',
        })
      );
    store.files
      .filter((f) => f.deleted)
      .forEach((f) =>
        list.push({ collection: 'files', collectionLabel: 'File', id: f.id, title: f.name, meta: f.deletedAt || '' })
      );
    return list;
  }, [
    store.tasks,
    store.projects,
    store.goals,
    store.notes,
    store.knowledge,
    store.habits,
    store.bookmarks,
    store.opportunities,
    store.businessIdeas,
    store.files,
  ]);

  return (
    <PageShell>
      <PageHeader
        title="Trash"
        description="Restore deleted items or permanently clear them from your local workspace."
        actions={
          trashedItems.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                store.requestConfirm({
                  title: 'Empty Trash?',
                  message: `This will permanently delete ${trashedItems.length} item(s). This action cannot be undone.`,
                  confirmLabel: 'Empty Trash',
                  danger: true,
                  onConfirm: store.emptyTrash,
                })
              }
            >
              Empty Trash
            </Button>
          )
        }
      />
      {trashedItems.length === 0 ? (
        <EmptyState
          title="Trash is empty"
          description="Deleted items across all Personal OS modules can be restored here."
        />
      ) : (
        <SurfaceCard className="p-0 overflow-hidden divide-y divide-[var(--border-subtle)]">
          {trashedItems.map((item) => (
            <div key={`${item.collection}-${item.id}`} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{item.title}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {item.collectionLabel}
                  {item.meta ? ` · Deleted ${item.meta}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => store.restoreItem(item.collection, item.id)}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => store.permanentlyDeleteItem(item.collection, item.id)}
                >
                  Delete Forever
                </Button>
              </div>
            </div>
          ))}
        </SurfaceCard>
      )}
    </PageShell>
  );
}

export function SettingsPage() {
  const store = usePersonalOSStore();
  const { settings } = store;
  const { t } = useI18n();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleExport = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      tasks: store.tasks,
      projects: store.projects,
      goals: store.goals,
      calendarEvents: store.calendarEvents,
      notes: store.notes,
      knowledge: store.knowledge,
      habits: store.habits,
      bookmarks: store.bookmarks,
      income: store.income,
      expenses: store.expenses,
      distributionRules: store.distributionRules,
      distributionHistory: store.distributionHistory,
      savingsGoals: store.savingsGoals,
      opportunities: store.opportunities,
      skills: store.skills,
      businessIdeas: store.businessIdeas,
      settings: store.settings,
    };
    const filename = `nexus-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    exportBlobFile(filename, JSON.stringify(snapshot, null, 2), 'application/json');
    store.addToast({
      title: t.exportJsonBackup,
      description: filename,
      variant: 'success',
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      store.addToast({
        title: 'Password too short',
        description: 'Use at least 8 characters.',
        variant: 'warning',
      });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    store.addToast({
      title: t.updatePassword,
      variant: 'success',
    });
  };

  return (
    <PageShell>
      <PageHeader
        title={t.settingsTitle}
        description={t.settingsDesc}
      />

      <SystemSettings />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Profile */}
        <SurfaceCard className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.profileIdentity}
          </h2>
          <div className="space-y-3">
            <div>
              <FieldLabel>{t.fullName}</FieldLabel>
              <Input
                value={settings.name}
                onChange={(e) => store.updateSettings({ name: e.target.value })}
                placeholder="User"
              />
            </div>
            <div>
              <FieldLabel>{t.emailAddress}</FieldLabel>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => store.updateSettings({ email: e.target.value })}
                placeholder="user@local"
              />
            </div>
            <div>
              <FieldLabel>{t.roleTitle}</FieldLabel>
              <Input
                value={settings.role}
                onChange={(e) => store.updateSettings({ role: e.target.value })}
                placeholder="—"
              />
            </div>
          </div>
        </SurfaceCard>

        {/* Appearance & Localization */}
        <SurfaceCard className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.appearanceLocalization}
          </h2>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">{t.themeMode}</div>
                <div className="text-xs text-[var(--text-muted)]">{t.themeModeDesc}</div>
              </div>
              <SegmentedControl<'dark' | 'light'>
                value={settings.theme}
                onChange={(theme) => {
                  store.updateSettings({ theme });
                  applyThemeToDocument(theme, settings.accent);
                }}
                options={[
                  { value: 'dark', label: t.dark },
                  { value: 'light', label: t.light },
                ]}
              />
            </div>

            <div>
              <FieldLabel>{t.accentColor}</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ACCENT_PRESETS) as AccentKey[]).map((key) => {
                  const preset = ACCENT_PRESETS[key];
                  const active = settings.accent === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        store.updateSettings({ accent: key });
                        applyThemeToDocument(settings.theme, key);
                      }}
                      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: preset.dark }}
                      />
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel>{t.displayCurrency}</FieldLabel>
                <Select
                  value={settings.currency}
                  onChange={(e) => store.updateSettings({ currency: e.target.value as CurrencyCode })}
                >
                  <option value="UZS">UZS (O&apos;zbek so&apos;mi)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </Select>
              </div>
              <div>
                <FieldLabel>{t.interfaceLanguage}</FieldLabel>
                <Select
                  value={settings.language}
                  onChange={(e) =>
                    store.updateSettings({
                      language: e.target.value as 'English' | 'Uzbek' | 'Russian',
                    })
                  }
                >
                  <option value="Uzbek">O&apos;zbekcha</option>
                  <option value="English">English</option>
                  <option value="Russian">Русский</option>
                </Select>
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Notifications & Telegram */}
        <SurfaceCard className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.notificationPrefs}
          </h2>
          <div className="space-y-2.5 text-sm">
            {[
              { key: 'taskReminders', label: 'Daily task reminders' },
              { key: 'deadlines', label: 'Approaching project & task deadlines' },
              { key: 'calendarAlerts', label: 'Calendar block alerts' },
              { key: 'savingsMilestones', label: 'Savings milestone updates' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-[var(--text-secondary)]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings.notifications[item.key as keyof typeof settings.notifications] as boolean}
                  onChange={(e) =>
                    store.updateNotificationPrefs({ [item.key]: e.target.checked })
                  }
                  className="accent-[var(--accent)] w-4 h-4"
                />
              </label>
            ))}
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <FieldLabel>Telegram</FieldLabel>
            <Input
              value={settings.notifications.telegramHandle}
              onChange={(e) =>
                store.updateNotificationPrefs({
                  telegramHandle: e.target.value,
                  telegramConnected: Boolean(e.target.value.trim()),
                })
              }
              placeholder="@username"
            />
          </div>
        </SurfaceCard>

        {/* Security & Data Management */}
        <SurfaceCard className="space-y-5">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.securityData}
          </h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel>Current Password</FieldLabel>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <FieldLabel>New Password</FieldLabel>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8"
                />
              </div>
            </div>
            <Button type="submit" variant="secondary" size="sm">
              {t.updatePassword}
            </Button>
          </form>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              {t.exportJsonBackup}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                store.requestConfirm({
                  title: t.resetSampleData,
                  message:
                    'This restores all modules to their original sample dataset and removes local edits.',
                  confirmLabel: t.resetSampleData,
                  danger: true,
                  onConfirm: store.resetAllData,
                })
              }
            >
              {t.resetSampleData}
            </Button>
          </div>
        </SurfaceCard>
      </div>
    </PageShell>
  );
}
