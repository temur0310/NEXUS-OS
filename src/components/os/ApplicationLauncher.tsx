import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { DESKTOP_APPS, type DesktopAppDefinition } from '../../config/desktopApps';
import { useI18n } from '../../i18n/translations';
import { useDesktopStore } from '../../store/useDesktopStore';

const CATEGORIES = ['All', 'Overview', 'Workspace', 'Personal', 'Finance', 'Career', 'System'] as const;

export function ApplicationLauncher() {
  const open = useDesktopStore((s) => s.launcherOpen);
  const setOpen = useDesktopStore((s) => s.setLauncherOpen);
  const openApp = useDesktopStore((s) => s.openApp);
  const { t, appName } = useI18n();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  const catLabels: Record<(typeof CATEGORIES)[number], string> = {
    All: t.catAll,
    Overview: t.catOverview,
    Workspace: t.catWorkspace,
    Personal: t.catPersonal,
    Finance: t.catFinance,
    Career: t.catCareer,
    System: t.catSystem,
  };

  useEffect(() => {
    if (open) {
      setQuery('');
      setCategory('All');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const filtered = useMemo<DesktopAppDefinition[]>(() => {
    const q = query.trim().toLowerCase();
    return DESKTOP_APPS.filter((app) => (category === 'All' ? true : app.category === category)).filter(
      (app) => {
        if (!q) return true;
        const loc = appName(app.id);
        return (
          app.title.toLowerCase().includes(q) ||
          app.shortLabel.toLowerCase().includes(q) ||
          loc.title.toLowerCase().includes(q) ||
          loc.shortLabel.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q)
        );
      }
    );
  }, [query, category, appName]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center p-6 bg-[#07090f]/78 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[82vh] flex flex-col rounded-2xl bg-[#111521]/92 border border-white/[0.12] shadow-2xl overflow-hidden"
          >
            {/* Header & Search */}
            <div className="p-5 border-b border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    {t.appLauncher}
                  </h2>
                  <p className="text-xs text-[#8E96A8]">{t.launcherSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.close}
                  className="rounded-lg p-2 text-[#9299A8] hover:text-white hover:bg-white/[0.08] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#7F889B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.filterApps}
                    className="w-full rounded-lg bg-[#0b0e16] border border-white/[0.1] pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#6D7689] focus:outline-none focus:border-[#8D7FF5]"
                  />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        category === cat
                          ? 'bg-[#7C6CF0]/24 text-white'
                          : 'text-[#8E96A8] hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      {catLabels[cat]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* App Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#8E96A8]">
                  {t.noAppsMatch} "{query}".
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {filtered.map((app) => {
                    const Icon = app.icon;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => openApp(app.id)}
                        className="group flex flex-col items-center gap-2 rounded-xl p-3 hover:bg-white/[0.07] transition-colors cursor-pointer"
                      >
                        <div
                          className="w-12 h-12 rounded-[13px] flex items-center justify-center bg-[#181E2D] border border-white/[0.1] shadow-md transition-transform duration-150 group-hover:scale-105"
                          style={{
                            backgroundImage: `linear-gradient(155deg, ${app.accentColor}26 0%, rgba(20, 25, 37, 0.94) 70%)`,
                          }}
                        >
                          <Icon className="w-5 h-5" style={{ color: app.accentColor }} />
                        </div>
                        <span className="text-[11px] font-medium text-[#E6EAF4] text-center leading-tight line-clamp-2">
                          {appName(app.id).shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
