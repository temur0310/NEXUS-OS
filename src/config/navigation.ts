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

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  group: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/', icon: LayoutDashboard, group: 'Overview' }],
  },
  {
    title: 'Workspace',
    items: [
      { label: 'Tasks', path: '/tasks', icon: CheckSquare, group: 'Workspace' },
      { label: 'Projects', path: '/projects', icon: FolderKanban, group: 'Workspace' },
      { label: 'Goals', path: '/goals', icon: Target, group: 'Workspace' },
      { label: 'Calendar', path: '/calendar', icon: Calendar, group: 'Workspace' },
    ],
  },
  {
    title: 'Personal',
    items: [
      { label: 'Notes', path: '/notes', icon: FileText, group: 'Personal' },
      { label: 'Knowledge Base', path: '/knowledge', icon: BookOpen, group: 'Personal' },
      { label: 'Habits', path: '/habits', icon: Flame, group: 'Personal' },
      { label: 'Bookmarks', path: '/bookmarks', icon: Bookmark, group: 'Personal' },
      { label: 'File Manager', path: '/files', icon: FolderOpen, group: 'Personal' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { label: 'Finance Overview', path: '/finance', icon: Wallet, group: 'Finance' },
      { label: 'Income', path: '/finance/income', icon: TrendingUp, group: 'Finance' },
      { label: 'Expenses', path: '/finance/expenses', icon: TrendingDown, group: 'Finance' },
      { label: 'Money Distribution', path: '/finance/distribution', icon: PieChart, group: 'Finance' },
      { label: 'Savings', path: '/finance/savings', icon: PiggyBank, group: 'Finance' },
    ],
  },
  {
    title: 'Career',
    items: [
      { label: 'Income Opportunities', path: '/career/opportunities', icon: Briefcase, group: 'Career' },
      { label: 'Skills & Career', path: '/career/skills', icon: GraduationCap, group: 'Career' },
      { label: 'Business Ideas', path: '/career/ideas', icon: Lightbulb, group: 'Career' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Notifications', path: '/notifications', icon: Bell, group: 'System' },
      { label: 'Archive', path: '/archive', icon: Archive, group: 'System' },
      { label: 'Trash', path: '/trash', icon: Trash2, group: 'System' },
      { label: 'Settings', path: '/settings', icon: Settings, group: 'System' },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
