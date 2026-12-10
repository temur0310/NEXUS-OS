import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  Bell,
  Bookmark,
  BookOpen,
  Briefcase,
  Calendar,
  CheckSquare,
  FileText,
  Flame,
  FolderKanban,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  PieChart,
  PiggyBank,
  Settings,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';

export type DesktopAppId =
  | 'dashboard'
  | 'tasks'
  | 'projects'
  | 'goals'
  | 'calendar'
  | 'notes'
  | 'knowledge'
  | 'finance'
  | 'income'
  | 'expenses'
  | 'distribution'
  | 'savings'
  | 'opportunities'
  | 'career'
  | 'ideas'
  | 'habits'
  | 'bookmarks'
  | 'files'
  | 'settings'
  | 'notifications'
  | 'archive'
  | 'trash';

export interface DesktopAppDefinition {
  id: DesktopAppId;
  title: string;
  shortLabel: string;
  route: string;
  icon: LucideIcon;
  category: 'Overview' | 'Workspace' | 'Personal' | 'Finance' | 'Career' | 'System';
  accentColor: string;
  defaultWidth: number;
  defaultHeight: number;
  showOnDesktop: boolean;
  defaultColumnSide: 'left' | 'right';
}

export const WALLPAPERS = [
  {
    id: 'obsidian-silk',
    name: 'Obsidian Silk',
    description: 'Deep graphite silk waves with muted indigo rim light',
    imageUrl: '/src/assets/images/nexus_wallpaper_obsidian_1796539007386.jpg',
    fallbackCss:
      'radial-gradient(ellipse 80% 60% at 75% 65%, rgba(92, 82, 168, 0.22), transparent 65%), linear-gradient(145deg, #07090e 0%, #0d1018 55%, #090b12 100%)',
  },
  {
    id: 'violet-horizon',
    name: 'Smoked Horizon',
    description: 'Atmospheric twilight silhouette with calm reflection',
    imageUrl: '/src/assets/images/nexus_wallpaper_horizon_1796539007804.jpg',
    fallbackCss:
      'radial-gradient(ellipse 90% 50% at 50% 72%, rgba(112, 98, 180, 0.24), transparent 65%), linear-gradient(180deg, #080a10 0%, #131624 68%, #0a0c14 100%)',
  },
  {
    id: 'graphite-field',
    name: 'Graphite Void',
    description: 'Pure minimalist architectural graphite gradient',
    imageUrl: '',
    fallbackCss:
      'radial-gradient(circle at 25% 20%, rgba(124, 108, 240, 0.14), transparent 48%), radial-gradient(circle at 80% 82%, rgba(52, 179, 126, 0.08), transparent 45%), linear-gradient(160deg, #080a0f 0%, #0f131c 50%, #090b11 100%)',
  },
  {
    id: 'indigo-zenith',
    name: 'Indigo Zenith',
    description: 'Soft overhead ambient vault lighting on dark slate',
    imageUrl: '',
    fallbackCss:
      'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(108, 122, 232, 0.22), transparent 65%), radial-gradient(circle at 50% 55%, rgba(124, 108, 240, 0.09), transparent 55%), linear-gradient(180deg, #0b0e17 0%, #080a0f 100%)',
  },
] as const;

export type WallpaperId = (typeof WALLPAPERS)[number]['id'];

export const DESKTOP_APPS: DesktopAppDefinition[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    shortLabel: 'Dashboard',
    route: '/',
    icon: LayoutDashboard,
    category: 'Overview',
    accentColor: '#7C6CF0',
    defaultWidth: 1080,
    defaultHeight: 680,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'tasks',
    title: 'Task Manager',
    shortLabel: 'Tasks',
    route: '/tasks',
    icon: CheckSquare,
    category: 'Workspace',
    accentColor: '#6E7BF2',
    defaultWidth: 1040,
    defaultHeight: 660,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'projects',
    title: 'Projects',
    shortLabel: 'Projects',
    route: '/projects',
    icon: FolderKanban,
    category: 'Workspace',
    accentColor: '#8B7CF6',
    defaultWidth: 1020,
    defaultHeight: 660,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'goals',
    title: 'Personal Goals',
    shortLabel: 'Goals',
    route: '/goals',
    icon: Target,
    category: 'Workspace',
    accentColor: '#34B37E',
    defaultWidth: 980,
    defaultHeight: 640,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    shortLabel: 'Calendar',
    route: '/calendar',
    icon: Calendar,
    category: 'Workspace',
    accentColor: '#5E8CEB',
    defaultWidth: 1060,
    defaultHeight: 680,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'notes',
    title: 'Notes',
    shortLabel: 'Notes',
    route: '/notes',
    icon: FileText,
    category: 'Personal',
    accentColor: '#A396F8',
    defaultWidth: 1040,
    defaultHeight: 660,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'knowledge',
    title: 'Knowledge Base',
    shortLabel: 'Knowledge Base',
    route: '/knowledge',
    icon: BookOpen,
    category: 'Personal',
    accentColor: '#6E7BF2',
    defaultWidth: 1020,
    defaultHeight: 660,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'habits',
    title: 'Habits',
    shortLabel: 'Habits',
    route: '/habits',
    icon: Flame,
    category: 'Personal',
    accentColor: '#D69E5C',
    defaultWidth: 1060,
    defaultHeight: 640,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'bookmarks',
    title: 'Bookmarks',
    shortLabel: 'Bookmarks',
    route: '/bookmarks',
    icon: Bookmark,
    category: 'Personal',
    accentColor: '#5E8CEB',
    defaultWidth: 980,
    defaultHeight: 620,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'files',
    title: 'File Manager',
    shortLabel: 'File Manager',
    route: '/files',
    icon: FolderOpen,
    category: 'Personal',
    accentColor: '#7C6CF0',
    defaultWidth: 1040,
    defaultHeight: 640,
    showOnDesktop: true,
    defaultColumnSide: 'left',
  },
  {
    id: 'finance',
    title: 'Finance Overview',
    shortLabel: 'Finance',
    route: '/finance',
    icon: Wallet,
    category: 'Finance',
    accentColor: '#34B37E',
    defaultWidth: 1060,
    defaultHeight: 680,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'income',
    title: 'Income',
    shortLabel: 'Income',
    route: '/finance/income',
    icon: TrendingUp,
    category: 'Finance',
    accentColor: '#34B37E',
    defaultWidth: 980,
    defaultHeight: 620,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'expenses',
    title: 'Expenses & Budgets',
    shortLabel: 'Expenses',
    route: '/finance/expenses',
    icon: TrendingDown,
    category: 'Finance',
    accentColor: '#D66B8A',
    defaultWidth: 1020,
    defaultHeight: 650,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'savings',
    title: 'Savings',
    shortLabel: 'Savings',
    route: '/finance/savings',
    icon: PiggyBank,
    category: 'Finance',
    accentColor: '#34B37E',
    defaultWidth: 980,
    defaultHeight: 640,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'opportunities',
    title: 'Income Opportunities',
    shortLabel: 'Opportunities',
    route: '/career/opportunities',
    icon: Briefcase,
    category: 'Career',
    accentColor: '#7C6CF0',
    defaultWidth: 1120,
    defaultHeight: 680,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'career',
    title: 'Skills & Career',
    shortLabel: 'Career',
    route: '/career/skills',
    icon: GraduationCap,
    category: 'Career',
    accentColor: '#5E8CEB',
    defaultWidth: 1000,
    defaultHeight: 650,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'ideas',
    title: 'Business Ideas',
    shortLabel: 'Business Ideas',
    route: '/career/ideas',
    icon: Lightbulb,
    category: 'Career',
    accentColor: '#D69E5C',
    defaultWidth: 1020,
    defaultHeight: 650,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  {
    id: 'settings',
    title: 'System Settings',
    shortLabel: 'Settings',
    route: '/settings',
    icon: Settings,
    category: 'System',
    accentColor: '#9299A8',
    defaultWidth: 1000,
    defaultHeight: 670,
    showOnDesktop: true,
    defaultColumnSide: 'right',
  },
  // Additional apps accessible from Finance, Dock, Launcher, Top Bar, and Search
  {
    id: 'distribution',
    title: 'Money Distribution',
    shortLabel: 'Distribution',
    route: '/finance/distribution',
    icon: PieChart,
    category: 'Finance',
    accentColor: '#7C6CF0',
    defaultWidth: 1060,
    defaultHeight: 680,
    showOnDesktop: false,
    defaultColumnSide: 'right',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    shortLabel: 'Notifications',
    route: '/notifications',
    icon: Bell,
    category: 'System',
    accentColor: '#7C6CF0',
    defaultWidth: 780,
    defaultHeight: 560,
    showOnDesktop: false,
    defaultColumnSide: 'right',
  },
  {
    id: 'archive',
    title: 'Archive',
    shortLabel: 'Archive',
    route: '/archive',
    icon: Archive,
    category: 'System',
    accentColor: '#9299A8',
    defaultWidth: 820,
    defaultHeight: 560,
    showOnDesktop: false,
    defaultColumnSide: 'right',
  },
  {
    id: 'trash',
    title: 'Trash',
    shortLabel: 'Trash',
    route: '/trash',
    icon: Trash2,
    category: 'System',
    accentColor: '#D66B8A',
    defaultWidth: 820,
    defaultHeight: 560,
    showOnDesktop: false,
    defaultColumnSide: 'right',
  },
];

export const DESKTOP_APP_MAP: Record<DesktopAppId, DesktopAppDefinition> = DESKTOP_APPS.reduce(
  (acc, app) => {
    acc[app.id] = app;
    return acc;
  },
  {} as Record<DesktopAppId, DesktopAppDefinition>
);

export const ROUTE_TO_APP_ID: Record<string, DesktopAppId> = DESKTOP_APPS.reduce(
  (acc, app) => {
    acc[app.route] = app.id;
    return acc;
  },
  {} as Record<string, DesktopAppId>
);

export const DEFAULT_PINNED_DOCK: DesktopAppId[] = [
  'dashboard',
  'tasks',
  'projects',
  'calendar',
  'notes',
  'finance',
  'distribution',
  'opportunities',
  'files',
  'settings',
];
