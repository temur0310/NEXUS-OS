import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Bookmark,
  BudgetLimit,
  BusinessIdea,
  CalendarEvent,
  ConfirmDialogState,
  DistributionRecord,
  DistributionRule,
  ExpenseEntry,
  FileItem,
  Goal,
  Habit,
  IncomeEntry,
  IncomeOpportunity,
  KnowledgeEntry,
  Note,
  NotificationItem,
  OpportunityStatus,
  Project,
  SavingsGoal,
  Skill,
  Task,
  TaskStatus,
  ToastMessage,
  UserSettings,
} from '../types';
import {
  initialBookmarks,
  initialBudgetLimits,
  initialBusinessIdeas,
  initialCalendarEvents,
  initialDistributionHistory,
  initialDistributionRules,
  initialExpenses,
  initialFiles,
  initialGoals,
  initialHabits,
  initialIncome,
  initialKnowledge,
  initialNotes,
  initialNotifications,
  initialOpportunities,
  initialProjects,
  initialSavingsGoals,
  initialSettings,
  initialSkills,
  initialTasks,
} from '../data/seedData';
import { generateId, todayISO } from '../utils/format';

export type SoftDeletableCollection =
  | 'tasks'
  | 'projects'
  | 'goals'
  | 'notes'
  | 'knowledge'
  | 'habits'
  | 'bookmarks'
  | 'opportunities'
  | 'businessIdeas'
  | 'files';

interface PersonalOSState {
  // Core domain data
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  calendarEvents: CalendarEvent[];
  notes: Note[];
  knowledge: KnowledgeEntry[];
  habits: Habit[];
  bookmarks: Bookmark[];
  income: IncomeEntry[];
  expenses: ExpenseEntry[];
  budgetLimits: BudgetLimit[];
  distributionRules: DistributionRule[];
  distributionHistory: DistributionRecord[];
  savingsGoals: SavingsGoal[];
  opportunities: IncomeOpportunity[];
  skills: Skill[];
  businessIdeas: BusinessIdea[];
  files: FileItem[];
  notifications: NotificationItem[];
  settings: UserSettings;

  // Ephemeral UI state (not persisted)
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  quickCreateOpen: boolean;
  quickCreateDefaultType: 'task' | 'note' | 'income' | 'expense' | 'event';
  toasts: ToastMessage[];
  confirmDialog: ConfirmDialogState;

  // UI Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  openQuickCreate: (defaultType?: 'task' | 'note' | 'income' | 'expense' | 'event') => void;
  closeQuickCreate: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (config: Omit<ConfirmDialogState, 'open'>) => void;
  closeConfirm: () => void;

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'history'>) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTaskStatus: (id: string, nextStatus?: TaskStatus) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;

  // Project actions
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;

  // Goal actions
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;

  // Calendar actions
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  updateCalendarEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Notes actions
  addNote: (note: Omit<Note, 'id' | 'updatedAt'>) => string;
  updateNote: (id: string, patch: Partial<Note>) => void;

  // Knowledge actions
  addKnowledge: (entry: Omit<KnowledgeEntry, 'id' | 'updatedAt'>) => void;
  updateKnowledge: (id: string, patch: Partial<KnowledgeEntry>) => void;

  // Habits actions
  addHabit: (habit: Omit<Habit, 'id' | 'completedDates'>) => void;
  toggleHabitDate: (habitId: string, dateIso: string) => void;

  // Bookmarks actions
  addBookmark: (bm: Omit<Bookmark, 'id' | 'createdAt'>) => void;
  updateBookmark: (id: string, patch: Partial<Bookmark>) => void;

  // Finance actions
  addIncome: (entry: Omit<IncomeEntry, 'id'>) => void;
  deleteIncome: (id: string) => void;
  addExpense: (entry: Omit<ExpenseEntry, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateBudgetLimit: (category: string, monthlyLimit: number) => void;
  setDistributionRules: (rules: DistributionRule[]) => void;
  recordDistribution: (sourceTitle: string, totalAmount: number) => boolean;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'transactions'>) => void;
  recordSavingsTransaction: (goalId: string, type: 'deposit' | 'withdrawal', amount: number, note: string) => void;
  deleteSavingsGoal: (id: string) => void;

  // Opportunities actions
  addOpportunity: (opp: Omit<IncomeOpportunity, 'id'>) => void;
  updateOpportunity: (id: string, patch: Partial<IncomeOpportunity>) => void;
  moveOpportunityStatus: (id: string, status: OpportunityStatus) => void;

  // Skills actions
  addSkill: (skill: Omit<Skill, 'id'>) => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  toggleSkillMilestone: (skillId: string, milestoneId: string) => void;
  deleteSkill: (id: string) => void;

  // Business Ideas actions
  addBusinessIdea: (idea: Omit<BusinessIdea, 'id'>) => void;
  updateBusinessIdea: (id: string, patch: Partial<BusinessIdea>) => void;

  // File Manager actions
  addFile: (file: Omit<FileItem, 'id' | 'uploadedAt'>) => void;

  // Notifications actions
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Archive & Trash unified actions
  archiveItem: (collection: SoftDeletableCollection, id: string, archived: boolean) => void;
  softDeleteItem: (collection: SoftDeletableCollection, id: string) => void;
  restoreItem: (collection: SoftDeletableCollection, id: string) => void;
  permanentlyDeleteItem: (collection: SoftDeletableCollection, id: string) => void;
  emptyTrash: () => void;

  // Settings actions
  updateSettings: (patch: Partial<UserSettings>) => void;
  updateNotificationPrefs: (patch: Partial<UserSettings['notifications']>) => void;
  resetAllData: () => void;
}

export const usePersonalOSStore = create<PersonalOSState>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      projects: initialProjects,
      goals: initialGoals,
      calendarEvents: initialCalendarEvents,
      notes: initialNotes,
      knowledge: initialKnowledge,
      habits: initialHabits,
      bookmarks: initialBookmarks,
      income: initialIncome,
      expenses: initialExpenses,
      budgetLimits: initialBudgetLimits,
      distributionRules: initialDistributionRules,
      distributionHistory: initialDistributionHistory,
      savingsGoals: initialSavingsGoals,
      opportunities: initialOpportunities,
      skills: initialSkills,
      businessIdeas: initialBusinessIdeas,
      files: initialFiles,
      notifications: initialNotifications,
      settings: initialSettings,

      sidebarCollapsed: false,
      commandPaletteOpen: false,
      quickCreateOpen: false,
      quickCreateDefaultType: 'task',
      toasts: [],
      confirmDialog: { open: false, title: '', message: '' },

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      openQuickCreate: (defaultType = 'task') =>
        set({ quickCreateOpen: true, quickCreateDefaultType: defaultType }),
      closeQuickCreate: () => set({ quickCreateOpen: false }),

      addToast: (toast) => {
        const id = generateId();
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3600);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      requestConfirm: (config) => set({ confirmDialog: { ...config, open: true } }),
      closeConfirm: () => set((s) => ({ confirmDialog: { ...s.confirmDialog, open: false } })),

      // Tasks
      addTask: (task) => {
        const now = todayISO();
        const newTask: Task = {
          ...task,
          id: generateId(),
          createdAt: now,
          history: [{ id: generateId(), action: 'Task created', timestamp: now }],
        };
        set((s) => ({ tasks: [newTask, ...s.tasks] }));
        get().addToast({ title: 'Task created', description: task.title, variant: 'success' });
      },
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...patch,
                  history: [
                    ...t.history,
                    { id: generateId(), action: 'Updated details', timestamp: todayISO() },
                  ],
                }
              : t
          ),
        })),
      toggleTaskStatus: (id, nextStatus) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            const resolved: TaskStatus =
              nextStatus ?? (t.status === 'completed' ? 'todo' : 'completed');
            return {
              ...t,
              status: resolved,
              history: [
                ...t.history,
                {
                  id: generateId(),
                  action: `Status set to ${resolved.replace('_', ' ')}`,
                  timestamp: todayISO(),
                },
              ],
            };
          }),
        })),
      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st
                  ),
                }
              : t
          ),
        })),
      addSubtask: (taskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [...t.subtasks, { id: generateId(), title, completed: false }],
                }
              : t
          ),
        })),
      deleteSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subtaskId) }
              : t
          ),
        })),

      // Projects
      addProject: (project) => {
        set((s) => ({ projects: [{ ...project, id: generateId() }, ...s.projects] }));
        get().addToast({ title: 'Project created', description: project.name, variant: 'success' });
      },
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      // Goals
      addGoal: (goal) => {
        set((s) => ({ goals: [{ ...goal, id: generateId() }, ...s.goals] }));
        get().addToast({ title: 'Goal created', description: goal.title, variant: 'success' });
      },
      updateGoal: (id, patch) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),
      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g;
            const milestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m
            );
            const doneCount = milestones.filter((m) => m.completed).length;
            const progress =
              milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : g.progress;
            return { ...g, milestones, progress };
          }),
        })),

      // Calendar
      addCalendarEvent: (ev) => {
        set((s) => ({ calendarEvents: [...s.calendarEvents, { ...ev, id: generateId() }] }));
        get().addToast({ title: 'Event scheduled', description: ev.title, variant: 'success' });
      },
      updateCalendarEvent: (id, patch) =>
        set((s) => ({
          calendarEvents: s.calendarEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      deleteCalendarEvent: (id) => {
        set((s) => ({ calendarEvents: s.calendarEvents.filter((e) => e.id !== id) }));
        get().addToast({ title: 'Event removed', variant: 'default' });
      },

      // Notes
      addNote: (note) => {
        const id = generateId();
        set((s) => ({ notes: [{ ...note, id, updatedAt: todayISO() }, ...s.notes] }));
        get().addToast({ title: 'Note saved', description: note.title, variant: 'success' });
        return id;
      },
      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: todayISO() } : n
          ),
        })),

      // Knowledge
      addKnowledge: (entry) => {
        set((s) => ({
          knowledge: [{ ...entry, id: generateId(), updatedAt: todayISO() }, ...s.knowledge],
        }));
        get().addToast({ title: 'Knowledge entry added', description: entry.title, variant: 'success' });
      },
      updateKnowledge: (id, patch) =>
        set((s) => ({
          knowledge: s.knowledge.map((k) =>
            k.id === id ? { ...k, ...patch, updatedAt: todayISO() } : k
          ),
        })),

      // Habits
      addHabit: (habit) => {
        set((s) => ({
          habits: [{ ...habit, id: generateId(), completedDates: [] }, ...s.habits],
        }));
        get().addToast({ title: 'Habit created', description: habit.name, variant: 'success' });
      },
      toggleHabitDate: (habitId, dateIso) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== habitId) return h;
            const exists = h.completedDates.includes(dateIso);
            const completedDates = exists
              ? h.completedDates.filter((d) => d !== dateIso)
              : [...h.completedDates, dateIso].sort();
            return { ...h, completedDates };
          }),
        })),

      // Bookmarks
      addBookmark: (bm) => {
        set((s) => ({
          bookmarks: [{ ...bm, id: generateId(), createdAt: todayISO() }, ...s.bookmarks],
        }));
        get().addToast({ title: 'Bookmark saved', description: bm.title, variant: 'success' });
      },
      updateBookmark: (id, patch) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),

      // Finance
      addIncome: (entry) => {
        set((s) => ({ income: [{ ...entry, id: generateId() }, ...s.income] }));
        get().addToast({ title: 'Income logged', description: entry.source, variant: 'success' });
      },
      deleteIncome: (id) => {
        set((s) => ({ income: s.income.filter((i) => i.id !== id) }));
        get().addToast({ title: 'Income entry removed' });
      },
      addExpense: (entry) => {
        set((s) => ({ expenses: [{ ...entry, id: generateId() }, ...s.expenses] }));
        get().addToast({ title: 'Expense recorded', description: entry.title, variant: 'success' });
      },
      deleteExpense: (id) => {
        set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }));
        get().addToast({ title: 'Expense entry removed' });
      },
      updateBudgetLimit: (category, monthlyLimit) =>
        set((s) => {
          const exists = s.budgetLimits.some((b) => b.category === category);
          const budgetLimits = exists
            ? s.budgetLimits.map((b) => (b.category === category ? { ...b, monthlyLimit } : b))
            : [...s.budgetLimits, { category, monthlyLimit }];
          return { budgetLimits };
        }),
      setDistributionRules: (rules) => set({ distributionRules: rules }),
      recordDistribution: (sourceTitle, totalAmount) => {
        const rules = get().distributionRules;
        const sum = rules.reduce((acc, r) => acc + r.percentage, 0);
        if (Math.round(sum) !== 100 || totalAmount <= 0) {
          get().addToast({
            title: 'Invalid distribution',
            description: 'Total percentage must equal 100% and amount must be positive.',
            variant: 'danger',
          });
          return false;
        }
        const record: DistributionRecord = {
          id: generateId(),
          date: todayISO(),
          sourceTitle: sourceTitle.trim() || 'Income Distribution',
          totalAmount,
          allocations: rules.map((r) => ({
            category: r.category,
            percentage: r.percentage,
            amount: Math.round((totalAmount * r.percentage) / 100),
          })),
        };
        set((s) => ({ distributionHistory: [record, ...s.distributionHistory] }));
        get().addToast({
          title: 'Distribution saved',
          description: `Allocated across ${rules.length} categories.`,
          variant: 'success',
        });
        return true;
      },
      addSavingsGoal: (goal) => {
        set((s) => ({
          savingsGoals: [{ ...goal, id: generateId(), transactions: [] }, ...s.savingsGoals],
        }));
        get().addToast({ title: 'Savings goal created', description: goal.name, variant: 'success' });
      },
      recordSavingsTransaction: (goalId, type, amount, note) => {
        if (amount <= 0) return;
        set((s) => ({
          savingsGoals: s.savingsGoals.map((g) => {
            if (g.id !== goalId) return g;
            const nextAmount =
              type === 'deposit' ? g.currentAmount + amount : Math.max(0, g.currentAmount - amount);
            return {
              ...g,
              currentAmount: nextAmount,
              transactions: [
                {
                  id: generateId(),
                  type,
                  amount,
                  date: todayISO(),
                  note: note || (type === 'deposit' ? 'Manual deposit' : 'Manual withdrawal'),
                },
                ...g.transactions,
              ],
            };
          }),
        }));
        get().addToast({
          title: type === 'deposit' ? 'Deposit recorded' : 'Withdrawal recorded',
          variant: 'success',
        });
      },
      deleteSavingsGoal: (id) => {
        set((s) => ({ savingsGoals: s.savingsGoals.filter((g) => g.id !== id) }));
        get().addToast({ title: 'Savings goal deleted' });
      },

      // Opportunities
      addOpportunity: (opp) => {
        set((s) => ({ opportunities: [{ ...opp, id: generateId() }, ...s.opportunities] }));
        get().addToast({ title: 'Opportunity added', description: opp.title, variant: 'success' });
      },
      updateOpportunity: (id, patch) =>
        set((s) => ({
          opportunities: s.opportunities.map((o) => (o.id === id ? { ...o, ...patch } : o)),
        })),
      moveOpportunityStatus: (id, status) =>
        set((s) => ({
          opportunities: s.opportunities.map((o) => (o.id === id ? { ...o, status } : o)),
        })),

      // Skills
      addSkill: (skill) => {
        set((s) => ({ skills: [{ ...skill, id: generateId() }, ...s.skills] }));
        get().addToast({ title: 'Skill added', description: skill.name, variant: 'success' });
      },
      updateSkill: (id, patch) =>
        set((s) => ({ skills: s.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)) })),
      toggleSkillMilestone: (skillId, milestoneId) =>
        set((s) => ({
          skills: s.skills.map((sk) => {
            if (sk.id !== skillId) return sk;
            const milestones = sk.milestones.map((m) =>
              m.id === milestoneId ? { ...m, done: !m.done } : m
            );
            return { ...sk, milestones };
          }),
        })),
      deleteSkill: (id) => {
        set((s) => ({ skills: s.skills.filter((sk) => sk.id !== id) }));
        get().addToast({ title: 'Skill removed' });
      },

      // Business Ideas
      addBusinessIdea: (idea) => {
        set((s) => ({ businessIdeas: [{ ...idea, id: generateId() }, ...s.businessIdeas] }));
        get().addToast({ title: 'Business idea saved', description: idea.title, variant: 'success' });
      },
      updateBusinessIdea: (id, patch) =>
        set((s) => ({
          businessIdeas: s.businessIdeas.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),

      // File Manager
      addFile: (file) => {
        set((s) => ({
          files: [{ ...file, id: generateId(), uploadedAt: todayISO() }, ...s.files],
        }));
        get().addToast({ title: 'File uploaded', description: file.name, variant: 'success' });
      },

      // Notifications
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      clearNotifications: () => set({ notifications: [] }),

      // Archive & Trash unified actions
      archiveItem: (collection, id, archived) => {
        set((s) => ({
          [collection]: (s[collection] as Array<{ id: string; archived?: boolean }>).map((item) =>
            item.id === id ? { ...item, archived } : item
          ),
        }));
        get().addToast({
          title: archived ? 'Moved to Archive' : 'Restored from Archive',
        });
      },
      softDeleteItem: (collection, id) => {
        set((s) => ({
          [collection]: (
            s[collection] as Array<{ id: string; deleted?: boolean; deletedAt?: string }>
          ).map((item) =>
            item.id === id ? { ...item, deleted: true, deletedAt: todayISO() } : item
          ),
        }));
        get().addToast({ title: 'Moved to Trash', description: 'Restore anytime from Trash.' });
      },
      restoreItem: (collection, id) => {
        set((s) => ({
          [collection]: (
            s[collection] as Array<{
              id: string;
              deleted?: boolean;
              deletedAt?: string;
              archived?: boolean;
            }>
          ).map((item) =>
            item.id === id ? { ...item, deleted: false, deletedAt: undefined, archived: false } : item
          ),
        }));
        get().addToast({ title: 'Item restored', variant: 'success' });
      },
      permanentlyDeleteItem: (collection, id) => {
        set((s) => ({
          [collection]: (s[collection] as Array<{ id: string }>).filter((item) => item.id !== id),
        }));
        get().addToast({ title: 'Permanently deleted', variant: 'warning' });
      },
      emptyTrash: () => {
        const collections: SoftDeletableCollection[] = [
          'tasks',
          'projects',
          'goals',
          'notes',
          'knowledge',
          'habits',
          'bookmarks',
          'opportunities',
          'businessIdeas',
          'files',
        ];
        set((s) => {
          const next: Record<string, unknown> = {};
          for (const col of collections) {
            next[col] = (s[col] as Array<{ deleted?: boolean }>).filter((item) => !item.deleted);
          }
          return next;
        });
        get().addToast({ title: 'Trash emptied' });
      },

      // Settings
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      updateNotificationPrefs: (patch) =>
        set((s) => ({
          settings: {
            ...s.settings,
            notifications: { ...s.settings.notifications, ...patch },
          },
        })),
      resetAllData: () => {
        set({
          tasks: initialTasks,
          projects: initialProjects,
          goals: initialGoals,
          calendarEvents: initialCalendarEvents,
          notes: initialNotes,
          knowledge: initialKnowledge,
          habits: initialHabits,
          bookmarks: initialBookmarks,
          income: initialIncome,
          expenses: initialExpenses,
          budgetLimits: initialBudgetLimits,
          distributionRules: initialDistributionRules,
          distributionHistory: initialDistributionHistory,
          savingsGoals: initialSavingsGoals,
          opportunities: initialOpportunities,
          skills: initialSkills,
          businessIdeas: initialBusinessIdeas,
          files: initialFiles,
          notifications: initialNotifications,
          settings: initialSettings,
        });
        get().addToast({ title: 'Workspace reset to sample data', variant: 'success' });
      },
    }),
    {
      name: 'personal-os-storage-v2',
      partialize: (state) => ({
        tasks: state.tasks,
        projects: state.projects,
        goals: state.goals,
        calendarEvents: state.calendarEvents,
        notes: state.notes,
        knowledge: state.knowledge,
        habits: state.habits,
        bookmarks: state.bookmarks,
        income: state.income,
        expenses: state.expenses,
        budgetLimits: state.budgetLimits,
        distributionRules: state.distributionRules,
        distributionHistory: state.distributionHistory,
        savingsGoals: state.savingsGoals,
        opportunities: state.opportunities,
        skills: state.skills,
        businessIdeas: state.businessIdeas,
        files: state.files,
        notifications: state.notifications,
        settings: state.settings,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
