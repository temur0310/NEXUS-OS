import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { ALL_NAV_ITEMS, NAV_GROUPS } from '../../config/navigation';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { applyThemeToDocument } from '../../utils/format';
import { CommandPalette } from './CommandPalette';
import { QuickCreateModal } from './QuickCreateModal';
import { FeedbackLayer } from './FeedbackLayer';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const sidebarCollapsed = usePersonalOSStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = usePersonalOSStore((s) => s.setSidebarCollapsed);
  const setCommandPaletteOpen = usePersonalOSStore((s) => s.setCommandPaletteOpen);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);
  const notifications = usePersonalOSStore((s) => s.notifications);
  const markNotificationRead = usePersonalOSStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = usePersonalOSStore((s) => s.markAllNotificationsRead);
  const settings = usePersonalOSStore((s) => s.settings);
  const updateSettings = usePersonalOSStore((s) => s.updateSettings);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeNav = ALL_NAV_ITEMS.find((item) => item.path === location.pathname) ?? ALL_NAV_ITEMS[0];

  // Sync theme & accent to HTML document
  useEffect(() => {
    applyThemeToDocument(settings.theme, settings.accent);
  }, [settings.theme, settings.accent]);

  // Global keyboard shortcuts (Ctrl+K / Cmd+K for search, Ctrl+Shift+N for quick create)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openQuickCreate('task');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCommandPaletteOpen, openQuickCreate]);

  // Close mobile drawer and popovers on navigation
  useEffect(() => {
    setMobileDrawerOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  };

  const initials = settings.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex">
      {/* Subtle slow ambient backdrop */}
      <div className="ambient-layer" aria-hidden="true">
        <div className="ambient-orb-1" />
        <div className="ambient-orb-2" />
      </div>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-[var(--border-subtle)] shrink-0">
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Personal OS
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer ${
              sidebarCollapsed ? 'mx-auto' : ''
            }`}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[var(--text-muted)] tracking-wide">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/' || item.path === '/finance'}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                          isActive
                            ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                        } ${sidebarCollapsed ? 'justify-center px-0' : ''}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                            }`}
                          />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          {!sidebarCollapsed && item.path === '/notifications' && unreadCount > 0 && (
                            <span className="ml-auto font-mono text-[11px] tabular-nums text-[var(--accent)]">
                              {unreadCount}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Wrapper */}
      <div
        className={`relative z-10 flex-1 flex flex-col min-w-0 transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-[248px]'
        }`}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-14 flex items-center justify-between gap-4 px-4 lg:px-7 bg-[var(--glass-bg)] backdrop-blur-md border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[var(--text-muted)] whitespace-nowrap">
                {activeNav.group}
              </span>
              <span className="hidden sm:inline text-[var(--text-muted)]">/</span>
              <span className="font-display font-semibold text-[var(--text-primary)] truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors cursor-pointer sm:w-56"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Search workspace...</span>
              <span className="hidden sm:inline ml-auto font-mono text-[10px] text-[var(--text-muted)]">
                Ctrl K
              </span>
            </button>

            {/* Quick Create */}
            <button
              type="button"
              onClick={() => openQuickCreate('task')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Create</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--accent)] text-white font-mono text-[10px] flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-40"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-[var(--text-secondary)] text-center">
                          All caught up.
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer ${
                              !n.read ? 'bg-[var(--accent-soft)]/35' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                                {n.title}
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                                {n.timestamp}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="border-t border-[var(--border-subtle)] p-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/notifications');
                        }}
                        className="w-full rounded-lg py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                      >
                        View all notifications
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              >
                {!avatarError && settings.avatarUrl ? (
                  <img
                    src={settings.avatarUrl}
                    alt={settings.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-7 h-7 rounded-full object-cover border border-[var(--border-strong)]"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold">
                    {initials}
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-[var(--text-primary)] max-w-[120px] truncate">
                  {settings.name.split(' ')[0]}
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-40"
                  >
                    <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {settings.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {settings.role}
                      </p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        {settings.theme === 'dark' ? (
                          <Sun className="w-3.5 h-3.5" />
                        ) : (
                          <Moon className="w-3.5 h-3.5" />
                        )}
                        {settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/settings');
                        }}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Workspace Settings
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[var(--glass-bg)] backdrop-blur-md border-t border-[var(--border-subtle)] flex items-center justify-around px-2">
        {[
          { label: 'Home', path: '/', icon: LayoutDashboard },
          { label: 'Tasks', path: '/tasks', icon: CheckSquare },
          { label: 'Finance', path: '/finance', icon: Wallet },
          { label: 'Notes', path: '/notes', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.path === '/' || tab.path === '/finance'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] rounded-lg text-[11px] font-medium ${
                  isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] rounded-lg text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Secondary Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col"
            >
              <div className="h-14 flex items-center justify-between px-4 border-b border-[var(--border-subtle)]">
                <span className="font-display text-base font-bold text-[var(--text-primary)]">
                  Personal OS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                {NAV_GROUPS.map((group) => (
                  <div key={group.title}>
                    <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                      {group.title}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/' || item.path === '/finance'}
                            className={({ isActive }) =>
                              `flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-medium ${
                                isActive
                                  ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`
                            }
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Global Overlays */}
      <CommandPalette />
      <QuickCreateModal />
      <FeedbackLayer />
    </div>
  );
}
