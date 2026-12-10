export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskHistoryEntry {
  id: string;
  action: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  category: string;
  tags: string[];
  subtasks: Subtask[];
  recurring: Recurrence;
  projectId?: string;
  goalId?: string;
  createdAt: string;
  history: TaskHistoryEntry[];
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  deadline: string;
  techStack: string[];
  githubUrl: string;
  progress: number;
  notes: string;
  goalId?: string;
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export type GoalHorizon = 'short_term' | 'long_term';

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  horizon: GoalHorizon;
  category: string;
  targetDate: string;
  progress: number;
  milestones: Milestone[];
  linkedProjectIds: string[];
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export type CalendarEventType = 'event' | 'deadline' | 'focus' | 'reminder';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  type: CalendarEventType;
  recurring: Recurrence;
  reminderMinutes: number;
  notes: string;
  deleted?: boolean;
  deletedAt?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  pinned: boolean;
  updatedAt: string;
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export type KnowledgeType = 'programming' | 'learning' | 'snippet' | 'documentation' | 'reference';

export interface KnowledgeEntry {
  id: string;
  title: string;
  type: KnowledgeType;
  category: string;
  content: string;
  codeSnippet?: string;
  language?: string;
  docUrl?: string;
  tags: string[];
  updatedAt: string;
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export interface Habit {
  id: string;
  name: string;
  category: string;
  frequency: 'daily' | 'weekly';
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  deleted?: boolean;
  deletedAt?: string;
}

export interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  date: string;
  category: string;
  recurring: boolean;
  notes?: string;
}

export interface ExpenseEntry {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  paymentMethod: 'Card' | 'Cash' | 'Bank Transfer' | 'Digital Wallet';
  notes?: string;
}

export interface BudgetLimit {
  category: string;
  monthlyLimit: number;
}

export interface DistributionRule {
  id: string;
  category: string;
  percentage: number;
  color: string;
}

export interface DistributionRecord {
  id: string;
  date: string;
  sourceTitle: string;
  totalAmount: number;
  allocations: { category: string; percentage: number; amount: number }[];
}

export interface SavingsTransaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  date: string;
  note: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  transactions: SavingsTransaction[];
}

export type OpportunityType = 'job' | 'freelance' | 'internship' | 'client' | 'business';
export type OpportunityStatus =
  | 'discovered'
  | 'researching'
  | 'preparing'
  | 'applied'
  | 'interview'
  | 'accepted'
  | 'rejected'
  | 'completed';

export interface IncomeOpportunity {
  id: string;
  title: string;
  type: OpportunityType;
  description: string;
  potentialIncome: number;
  requiredSkills: string[];
  requirements: string;
  applicationUrl: string;
  deadline: string;
  status: OpportunityStatus;
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
  progress: number;
  resources: { title: string; url: string }[];
  relatedProjects: string[];
  milestones: { id: string; title: string; done: boolean }[];
}

export type BusinessIdeaStatus = 'concept' | 'validating' | 'prototyping' | 'building' | 'paused';

export interface BusinessIdea {
  id: string;
  title: string;
  problem: string;
  solution: string;
  targetAudience: string;
  potentialCustomers: string;
  estimatedCosts: string;
  revenueModel: string;
  technologies: string[];
  status: BusinessIdeaStatus;
  notes: string;
  archived?: boolean;
  deleted?: boolean;
  deletedAt?: string;
}

export interface FileItem {
  id: string;
  name: string;
  folder: string;
  category: 'Documents' | 'Finance' | 'Design' | 'Code' | 'Media';
  sizeBytes: number;
  mimeType: string;
  uploadedAt: string;
  dataUrl?: string;
  deleted?: boolean;
  deletedAt?: string;
}

export type NotificationType = 'task' | 'deadline' | 'calendar' | 'savings' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  timestamp: string;
  read: boolean;
  link?: string;
}

export type CurrencyCode = 'UZS' | 'USD' | 'EUR';
export type AccentKey = 'violet' | 'indigo' | 'emerald' | 'blue' | 'rose';

export interface UserSettings {
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
  theme: 'dark' | 'light';
  accent: AccentKey;
  currency: CurrencyCode;
  language: 'English' | 'Uzbek' | 'Russian';
  notifications: {
    taskReminders: boolean;
    deadlines: boolean;
    calendarAlerts: boolean;
    savingsMilestones: boolean;
    telegramConnected: boolean;
    telegramHandle: string;
  };
  quickNote: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm?: () => void;
}
