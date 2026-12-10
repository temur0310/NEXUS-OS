import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Grid2x2, Image, Lock, Monitor, Moon, Plus, Search, Sun } from 'lucide-react';
import { DESKTOP_APPS, type DesktopAppId } from '../../config/desktopApps';
import { useDesktopStore } from '../../store/useDesktopStore';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { applyThemeToDocument } from '../../utils/format';

interface SearchResult {
  id: string;
  label: string;
  meta: string;
  action: () => void;
}

export function CommandPalette() {
  const open = usePersonalOSStore((s) => s.commandPaletteOpen);
  const setOpen = usePersonalOSStore((s) => s.setCommandPaletteOpen);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);
  const tasks = usePersonalOSStore((s) => s.tasks);
  const projects = usePersonalOSStore((s) => s.projects);
  const notes = usePersonalOSStore((s) => s.notes);
  const knowledge = usePersonalOSStore((s) => s.knowledge);
  const opportunities = usePersonalOSStore((s) => s.opportunities);
  const bookmarks = usePersonalOSStore((s) => s.bookmarks);
  const settings = usePersonalOSStore((s) => s.settings);
  const updateSettings = usePersonalOSStore((s) => s.updateSettings);

  const openApp = useDesktopStore((s) => s.openApp);
  const setLauncherOpen = useDesktopStore((s) => s.setLauncherOpen);
  const showDesktopToggle = useDesktopStore((s) => s.showDesktopToggle);
  const cycleWallpaper = useDesktopStore((s) => s.cycleWallpaper);
  const setLocked = useDesktopStore((s) => s.setLocked);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    const closeAnd = (fn: () => void) => () => {
      setOpen(false);
      fn();
    };

    const launch = (appId: DesktopAppId) => closeAnd(() => openApp(appId));

    if (!q) {
      list.push(
        {
          id: 'qa-launcher',
          label: 'Open NEXUS Application Launcher',
          meta: 'NEXUS OS',
          action: closeAnd(() => setLauncherOpen(true)),
        },
        {
          id: 'qa-task',
          label: 'Create new task',
          meta: 'Quick Action',
          action: closeAnd(() => openQuickCreate('task')),
        },
        {
          id: 'qa-expense',
          label: 'Log expense',
          meta: 'Quick Action',
          action: closeAnd(() => openQuickCreate('expense')),
        },
        {
          id: 'qa-wallpaper',
          label: 'Cycle desktop wallpaper',
          meta: 'Desktop',
          action: closeAnd(cycleWallpaper),
        },
        {
          id: 'qa-desktop',
          label: 'Toggle Show Desktop',
          meta: 'Window Manager',
          action: closeAnd(showDesktopToggle),
        },
        {
          id: 'qa-theme',
          label: `Switch to ${settings.theme === 'dark' ? 'Light' : 'Dark'} mode`,
          meta: 'Appearance',
          action: closeAnd(() => {
            const next = settings.theme === 'dark' ? 'light' : 'dark';
            updateSettings({ theme: next });
            applyThemeToDocument(next, settings.accent);
          }),
        }
      );
      DESKTOP_APPS.slice(0, 8).forEach((app) => {
        list.push({
          id: `app-${app.id}`,
          label: app.title,
          meta: `App · ${app.category}`,
          action: launch(app.id),
        });
      });
      return list;
    }

    // System commands matching query
    if ('show desktop minimize all'.includes(q)) {
      list.push({
        id: 'qa-desktop',
        label: 'Show Desktop (Minimize All Windows)',
        meta: 'NEXUS OS',
        action: closeAnd(showDesktopToggle),
      });
    }
    if ('wallpaper background'.includes(q)) {
      list.push({
        id: 'qa-wallpaper',
        label: 'Change Desktop Wallpaper',
        meta: 'NEXUS OS',
        action: closeAnd(cycleWallpaper),
      });
    }
    if ('lock screen power'.includes(q)) {
      list.push({
        id: 'qa-lock',
        label: 'Lock NEXUS OS',
        meta: 'System',
        action: closeAnd(() => setLocked(true)),
      });
    }

    DESKTOP_APPS.forEach((app) => {
      if (
        app.title.toLowerCase().includes(q) ||
        app.shortLabel.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      ) {
        list.push({
          id: `app-${app.id}`,
          label: app.title,
          meta: `Open ${app.category}`,
          action: launch(app.id),
        });
      }
    });

    tasks
      .filter((t) => !t.deleted && !t.archived && t.title.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((t) =>
        list.push({
          id: `t-${t.id}`,
          label: t.title,
          meta: `Task · ${t.priority}`,
          action: launch('tasks'),
        })
      );

    projects
      .filter((p) => !p.deleted && p.name.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((p) =>
        list.push({
          id: `p-${p.id}`,
          label: p.name,
          meta: `Project · ${p.status}`,
          action: launch('projects'),
        })
      );

    notes
      .filter((n) => !n.deleted && (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)))
      .slice(0, 4)
      .forEach((n) =>
        list.push({
          id: `n-${n.id}`,
          label: n.title,
          meta: `Note · ${n.category}`,
          action: launch('notes'),
        })
      );

    knowledge
      .filter((k) => !k.deleted && k.title.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((k) =>
        list.push({
          id: `k-${k.id}`,
          label: k.title,
          meta: `Knowledge · ${k.category}`,
          action: launch('knowledge'),
        })
      );

    opportunities
      .filter((o) => !o.deleted && o.title.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((o) =>
        list.push({
          id: `o-${o.id}`,
          label: o.title,
          meta: `Opportunity · ${o.status}`,
          action: launch('opportunities'),
        })
      );

    bookmarks
      .filter((b) => !b.deleted && b.title.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((b) =>
        list.push({
          id: `b-${b.id}`,
          label: b.title,
          meta: `Bookmark · ${b.category}`,
          action: launch('bookmarks'),
        })
      );

    return list;
  }, [
    query,
    tasks,
    projects,
    notes,
    knowledge,
    opportunities,
    bookmarks,
    settings,
    openApp,
    openQuickCreate,
    setOpen,
    setLauncherOpen,
    showDesktopToggle,
    cycleWallpaper,
    setLocked,
    updateSettings,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      results[activeIndex].action();
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[160] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl bg-[var(--bg-card)]/95 backdrop-blur-2xl border border-[var(--border-strong)] shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
              <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search NEXUS OS apps, tasks, projects, notes, or commands..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">ESC</span>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-secondary)]">
                  No results found for "{query}".
                </div>
              ) : (
                results.map((item, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.action}
                      className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.id === 'qa-theme' ? (
                          settings.theme === 'dark' ? (
                            <Sun className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                          ) : (
                            <Moon className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                          )
                        ) : item.id === 'qa-launcher' ? (
                          <Grid2x2 className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                        ) : item.id === 'qa-wallpaper' ? (
                          <Image className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                        ) : item.id === 'qa-desktop' ? (
                          <Monitor className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                        ) : item.id === 'qa-lock' ? (
                          <Lock className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                        ) : item.id.startsWith('qa-') ? (
                          <Plus className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                        )}
                        <span className="text-sm font-medium truncate text-[var(--text-primary)]">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--text-muted)] whitespace-nowrap shrink-0">
                        {item.meta}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
