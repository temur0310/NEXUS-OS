import type {
  Bookmark,
  BudgetLimit,
  BusinessIdea,
  CalendarEvent,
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
  Project,
  SavingsGoal,
  Skill,
  Task,
  UserSettings,
} from '../types';
import { offsetDateISO, todayISO } from '../utils/format';

export const DEFAULT_AVATAR = '';

const today = todayISO();

export const initialSettings: UserSettings = {
  name: 'User',
  email: '',
  role: '',
  avatarUrl: '',
  theme: 'dark',
  accent: 'violet',
  currency: 'UZS',
  language: 'Uzbek',
  notifications: {
    taskReminders: true,
    deadlines: true,
    calendarAlerts: true,
    savingsMilestones: true,
    telegramConnected: false,
    telegramHandle: '',
  },
  quickNote: '',
};

export const initialProjects: Project[] = [
  {
    id: 'proj-demo-1',
    name: 'Misol: Shaxsiy loyiha (Demo)',
    description: 'Bu namuna loyiha. Uni tahrirlashingiz, o‘chirishingiz yoki "+ New Project" orqali o‘zingiznikini qo‘shishingiz mumkin.',
    status: 'active',
    startDate: today,
    deadline: offsetDateISO(30),
    techStack: ['React', 'TypeScript'],
    githubUrl: '',
    progress: 35,
    notes: 'Loyiha bosqichlari va qaydlarini shu yerda yuritishingiz mumkin.',
    goalId: 'goal-demo-1',
  },
];

export const initialGoals: Goal[] = [
  {
    id: 'goal-demo-1',
    title: 'Misol: 3 oylik shaxsiy maqsad (Demo)',
    description: 'Maqsadlaringizni bosqichlarga bo‘lib, bajarilish foizini kuzating.',
    horizon: 'short_term',
    category: 'Personal',
    targetDate: offsetDateISO(90),
    progress: 50,
    milestones: [
      { id: 'm-demo-1', title: 'Birinchi qadam bajarildi', completed: true },
      { id: 'm-demo-2', title: 'Keyingi bosqichni yakunlash', completed: false },
    ],
    linkedProjectIds: ['proj-demo-1'],
  },
];

export const initialTasks: Task[] = [
  {
    id: 'task-demo-1',
    title: 'Misol: Birinchi vazifangizni yarating (Demo)',
    description: 'Bu demo vazifa. Belgilash, tahrirlash, kichik vazifa qo‘shish yoki o‘chirish orqali sinab ko‘ring.',
    priority: 'medium',
    status: 'todo',
    dueDate: today,
    category: 'Personal',
    tags: ['demo'],
    subtasks: [
      { id: 'st-demo-1', title: 'Sozlamalarda ismingizni kiriting', completed: false },
      { id: 'st-demo-2', title: 'Yangi vazifa qo‘shib ko‘ring', completed: false },
    ],
    recurring: 'none',
    projectId: 'proj-demo-1',
    goalId: 'goal-demo-1',
    createdAt: today,
    history: [{ id: 'h-demo-1', action: 'Demo created', timestamp: today }],
  },
];

export const initialCalendarEvents: CalendarEvent[] = [
  {
    id: 'ev-demo-1',
    title: 'Misol: Kunlik rejalashtirish (Demo)',
    date: today,
    startTime: '10:00',
    endTime: '11:00',
    type: 'focus',
    recurring: 'none',
    reminderMinutes: 15,
    notes: 'Taqvimda tadbirlar, uchrashuvlar va eslatmalar qo‘shishingiz mumkin.',
  },
];

export const initialNotes: Note[] = [
  {
    id: 'note-demo-1',
    title: 'Misol: Xush kelibsiz — Qaydlar (Demo)',
    content: `# NEXUS OS Qaydlar\n\nBu yerda shaxsiy qaydlar, rejalar va g‘oyalaringizni saqlashingiz mumkin.\n\n- Barcha ma’lumotlar kompyuteringizda lokal saqlanadi.\n- Ushbu demo qaydini bemalol tahrirlang yoki o‘chiring.`,
    category: 'Personal',
    tags: ['demo'],
    pinned: true,
    updatedAt: today,
  },
];

export const initialKnowledge: KnowledgeEntry[] = [
  {
    id: 'kb-demo-1',
    title: 'Misol: Bilimlar bazasi yozuvi (Demo)',
    type: 'reference',
    category: 'General',
    content: 'Foydali maqolalar, kod parchalari va o‘rgangan bilimlaringizni teglar bilan tartiblab saqlang.',
    tags: ['demo'],
    updatedAt: today,
  },
];

export const initialHabits: Habit[] = [
  {
    id: 'hab-demo-1',
    name: 'Misol: Kunlik 30 daqiqa mutolaa (Demo)',
    category: 'Learning',
    frequency: 'daily',
    targetPerWeek: 5,
    completedDates: [today],
  },
];

export const initialBookmarks: Bookmark[] = [
  {
    id: 'bm-demo-1',
    title: 'Misol: Foydali sayt (Demo)',
    url: 'https://example.com',
    description: 'Muhim havola va resurslarni toifalar bo‘yicha saqlang.',
    category: 'General',
    tags: ['demo'],
    favorite: true,
    createdAt: today,
  },
];

export const initialIncome: IncomeEntry[] = [
  {
    id: 'inc-demo-1',
    source: 'Misol: Oylik daromad (Demo)',
    amount: 5000000,
    date: today,
    category: 'Salary & Retainer',
    recurring: true,
    notes: 'Namuna daromad yozuvi',
  },
];

export const initialExpenses: ExpenseEntry[] = [
  {
    id: 'exp-demo-1',
    title: 'Misol: Kundalik xarajat (Demo)',
    category: 'Food & Dining',
    date: today,
    amount: 150000,
    paymentMethod: 'Card',
  },
];

export const initialBudgetLimits: BudgetLimit[] = [
  { category: 'Food & Dining', monthlyLimit: 1500000 },
];

export const initialDistributionRules: DistributionRule[] = [
  { id: 'dist-1', category: 'Savings', percentage: 20, color: '#34B37E' },
  { id: 'dist-2', category: 'Daily Needs', percentage: 40, color: '#7C6CF0' },
  { id: 'dist-3', category: 'Education', percentage: 15, color: '#5E8CEB' },
  { id: 'dist-4', category: 'Personal', percentage: 15, color: '#D69E5C' },
  { id: 'dist-5', category: 'Emergency Fund', percentage: 10, color: '#D66B8A' },
];

export const initialDistributionHistory: DistributionRecord[] = [
  {
    id: 'dh-demo-1',
    date: today,
    sourceTitle: 'Misol: Daromad taqsimoti (Demo)',
    totalAmount: 5000000,
    allocations: [
      { category: 'Savings', percentage: 20, amount: 1000000 },
      { category: 'Daily Needs', percentage: 40, amount: 2000000 },
      { category: 'Education', percentage: 15, amount: 750000 },
      { category: 'Personal', percentage: 15, amount: 750000 },
      { category: 'Emergency Fund', percentage: 10, amount: 500000 },
    ],
  },
];

export const initialSavingsGoals: SavingsGoal[] = [
  {
    id: 'sav-demo-1',
    name: 'Misol: Zaxira jamg‘armasi (Demo)',
    targetAmount: 10000000,
    currentAmount: 1000000,
    deadline: offsetDateISO(180),
    transactions: [
      { id: 'stx-demo-1', type: 'deposit', amount: 1000000, date: today, note: 'Boshlang‘ich namuna' },
    ],
  },
];

export const initialOpportunities: IncomeOpportunity[] = [
  {
    id: 'opp-demo-1',
    title: 'Misol: Yangi loyiha imkoniyati (Demo)',
    type: 'freelance',
    description: 'Daromad va karyera imkoniyatlarini bosqichma-bosqich kuzating.',
    potentialIncome: 4000000,
    requiredSkills: ['TypeScript'],
    requirements: 'Namuna talablar',
    applicationUrl: '',
    deadline: offsetDateISO(14),
    status: 'discovered',
  },
];

export const initialSkills: Skill[] = [
  {
    id: 'sk-demo-1',
    name: 'Misol: Asosiy ko‘nikma (Demo)',
    category: 'General',
    level: 'Intermediate',
    progress: 40,
    resources: [],
    relatedProjects: ['Misol: Shaxsiy loyiha (Demo)'],
    milestones: [{ id: 'sm-demo-1', title: 'Birinchi bosqich', done: false }],
  },
];

export const initialBusinessIdeas: BusinessIdea[] = [
  {
    id: 'idea-demo-1',
    title: 'Misol: Biznes g‘oya (Demo)',
    problem: 'Hal qilinadigan muammo tavsifi.',
    solution: 'Taklif qilinayotgan yechim.',
    targetAudience: 'Maqsadli auditoriya.',
    potentialCustomers: 'Potensial mijozlar.',
    estimatedCosts: 'Taxminiy xarajatlar.',
    revenueModel: 'Daromad modeli.',
    technologies: ['Web'],
    status: 'validating',
    notes: 'O‘z g‘oyalaringizni shu formatda saqlang.',
  },
];

export const initialFiles: FileItem[] = [
  {
    id: 'file-demo-1',
    name: 'Misol_Hujjat_Demo.txt',
    folder: 'Documents',
    category: 'Documents',
    sizeBytes: 1024,
    mimeType: 'text/plain',
    uploadedAt: today,
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'not-demo-1',
    title: 'NEXUS OS ga xush kelibsiz',
    message: 'Sozlamalarda ismingizni kiriting va har bir bo‘limdagi demo misol asosida o‘z ma’lumotlaringizni qo‘shing.',
    type: 'system',
    timestamp: 'Hozir',
    read: false,
    link: '/settings',
  },
];
