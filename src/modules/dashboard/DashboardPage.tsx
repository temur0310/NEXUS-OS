import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, CheckCircle2, Circle, Plus } from 'lucide-react';
import {
  AnimatedNumber,
  Button,
  PageShell,
  ProgressBar,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import {
  formatCompactMoney,
  formatMoney,
  formatShortDate,
  offsetDateISO,
  todayISO,
} from '../../utils/format';

const PRIORITY_TEXT: Record<string, string> = {
  urgent: 'text-rose-500 dark:text-rose-400',
  high: 'text-amber-500 dark:text-amber-400',
  medium: 'text-[var(--accent)]',
  low: 'text-[var(--text-muted)]',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const tasks = usePersonalOSStore((s) => s.tasks);
  const projects = usePersonalOSStore((s) => s.projects);
  const goals = usePersonalOSStore((s) => s.goals);
  const calendarEvents = usePersonalOSStore((s) => s.calendarEvents);
  const income = usePersonalOSStore((s) => s.income);
  const expenses = usePersonalOSStore((s) => s.expenses);
  const savingsGoals = usePersonalOSStore((s) => s.savingsGoals);
  const habits = usePersonalOSStore((s) => s.habits);
  const settings = usePersonalOSStore((s) => s.settings);
  const toggleTaskStatus = usePersonalOSStore((s) => s.toggleTaskStatus);
  const updateSettings = usePersonalOSStore((s) => s.updateSettings);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const today = todayISO();
  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  const activeTasks = useMemo(() => tasks.filter((t) => !t.deleted && !t.archived), [tasks]);
  const todaysTasks = useMemo(
    () =>
      activeTasks
        .filter((t) => t.dueDate <= today || t.status === 'in_progress')
        .sort((a, b) => (a.status === 'completed' ? 1 : -1) - (b.status === 'completed' ? 1 : -1))
        .slice(0, 6),
    [activeTasks, today]
  );

  const upcomingDeadlines = useMemo(
    () =>
      activeTasks
        .filter((t) => t.status !== 'completed' && t.dueDate >= today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 4),
    [activeTasks, today]
  );

  const activeProjects = useMemo(
    () => projects.filter((p) => !p.deleted && !p.archived && (p.status === 'active' || p.status === 'planning')),
    [projects]
  );

  const activeGoals = useMemo(
    () => goals.filter((g) => !g.deleted && !g.archived).slice(0, 3),
    [goals]
  );

  const upcomingEvents = useMemo(
    () =>
      calendarEvents
        .filter((e) => !e.deleted && e.date >= today)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .slice(0, 4),
    [calendarEvents, today]
  );

  const financeSummary = useMemo(() => {
    const cutoff = offsetDateISO(-30);
    const totalIncomeAll = income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpensesAll = expenses.reduce((sum, e) => sum + e.amount, 0);
    const monthlyIncome = income
      .filter((i) => i.date >= cutoff)
      .reduce((sum, i) => sum + i.amount, 0);
    const monthlyExpenses = expenses
      .filter((e) => e.date >= cutoff)
      .reduce((sum, e) => sum + e.amount, 0);
    const totalSavingsCurrent = savingsGoals.reduce((sum, s) => sum + s.currentAmount, 0);
    const totalSavingsTarget = savingsGoals.reduce((sum, s) => sum + s.targetAmount, 0);
    const balance = totalIncomeAll - totalExpensesAll + totalSavingsCurrent;
    const savingsPct =
      totalSavingsTarget > 0 ? Math.round((totalSavingsCurrent / totalSavingsTarget) * 100) : 0;

    return {
      balance,
      monthlyIncome,
      monthlyExpenses,
      totalSavingsCurrent,
      totalSavingsTarget,
      savingsPct,
    };
  }, [income, expenses, savingsGoals]);

  const weeklyProductivity = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const dateStr = offsetDateISO(idx - 6);
      const dayLabel = new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
      });
      const habitsDone = habits.filter((h) => !h.deleted && h.completedDates.includes(dateStr)).length;
      const tasksCompleted = activeTasks.filter(
        (t) =>
          t.status === 'completed' &&
          (t.dueDate === dateStr || t.history.some((h) => h.timestamp === dateStr))
      ).length;
      return {
        day: dayLabel,
        score: habitsDone * 2 + tasksCompleted * 3,
        habits: habitsDone,
        tasks: tasksCompleted,
      };
    });
  }, [habits, activeTasks]);

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.04, duration: 0.24, ease: [0.16, 1, 0.3, 1] as const },
    }),
  };

  return (
    <PageShell>
      {/* Welcome Header & Live Clock */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
            {now.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}{' '}
            ·{' '}
            {now.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {greeting}, {(settings.name.trim() || 'User').split(' ')[0]}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => navigate('/finance/distribution')}>
            Distribute Income
          </Button>
          <Button size="sm" onClick={() => openQuickCreate('task')}>
            <Plus className="w-3.5 h-3.5" />
            New Task
          </Button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Balance',
            value: financeSummary.balance,
            sub: 'Liquid accounts + savings reserves',
            route: '/finance',
            accent: 'text-[var(--text-primary)]',
          },
          {
            label: 'Monthly Income',
            value: financeSummary.monthlyIncome,
            sub: 'Last 30 days gross inflows',
            route: '/finance/income',
            accent: 'text-[var(--accent-secondary)]',
          },
          {
            label: 'Monthly Expenses',
            value: financeSummary.monthlyExpenses,
            sub: 'Last 30 days tracked spending',
            route: '/finance/expenses',
            accent: 'text-[var(--text-primary)]',
          },
          {
            label: 'Savings Reserves',
            value: financeSummary.totalSavingsCurrent,
            sub: `${financeSummary.savingsPct}% of ${formatCompactMoney(financeSummary.totalSavingsTarget, settings.currency)} target`,
            route: '/finance/savings',
            accent: 'text-[var(--accent)]',
          },
        ].map((kpi, idx) => (
          <motion.div key={kpi.label} custom={idx} initial="hidden" animate="visible" variants={cardVariants}>
            <SurfaceCard interactive onClick={() => navigate(kpi.route)} className="h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">{kpi.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </div>
              <div className={`mt-2.5 text-xl sm:text-2xl font-semibold tracking-tight ${kpi.accent}`}>
                <AnimatedNumber
                  value={kpi.value}
                  formatter={(n) => formatCompactMoney(n, settings.currency)}
                />
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-muted)] truncate">{kpi.sub}</p>
            </SurfaceCard>
          </motion.div>
        ))}
      </div>

      {/* Main Bento Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Tasks */}
        <motion.div custom={4} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-7">
          <SurfaceCard className="h-full flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Today&apos;s Focus Tasks
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                  {activeTasks.filter((t) => t.status === 'completed').length} of {activeTasks.length} tasks completed
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                All tasks
              </button>
            </div>

            <div className="mt-2 divide-y divide-[var(--border-subtle)] flex-1">
              {todaysTasks.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
                  No active tasks scheduled for today.
                </p>
              ) : (
                todaysTasks.map((task) => {
                  const done = task.status === 'completed';
                  return (
                    <div
                      key={task.id}
                      className="flex items-start justify-between gap-3 py-3 group"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(task.id)}
                        className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] mt-0.5 shrink-0 transition-colors" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              done
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                            <span className={PRIORITY_TEXT[task.priority]}>{task.priority}</span>
                            <span aria-hidden="true">·</span>
                            <span>{task.category}</span>
                            {task.subtasks.length > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>
                      <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap shrink-0">
                        {formatShortDate(task.dueDate)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </SurfaceCard>
        </motion.div>

        {/* Weekly Productivity Chart */}
        <motion.div custom={5} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-5">
          <SurfaceCard className="h-full flex flex-col">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Weekly Productivity
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Combined habit consistency &amp; task completions
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/habits')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Habits
              </button>
            </div>
            <div className="h-52 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyProductivity} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                      fontSize: 12,
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Momentum Index"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fill="url(#prodGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SurfaceCard>
        </motion.div>

        {/* Active Projects */}
        <motion.div custom={6} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-4">
          <SurfaceCard className="h-full flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Active Projects
              </h2>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            <div className="mt-4 space-y-4 flex-1">
              {activeProjects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {proj.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      {proj.progress}%
                    </span>
                  </div>
                  <ProgressBar value={proj.progress} />
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{proj.status.replace('_', ' ')}</span>
                    <span className="font-mono tabular-nums">Due {formatShortDate(proj.deadline)}</span>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </motion.div>

        {/* Goal Progress + Savings Progress */}
        <motion.div custom={7} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-4">
          <SurfaceCard className="h-full flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Goals &amp; Savings Progress
              </h2>
              <button
                type="button"
                onClick={() => navigate('/goals')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Goals
              </button>
            </div>
            <div className="mt-4 space-y-4 flex-1">
              {activeGoals.map((goal) => (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {goal.title}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
                      {goal.progress}%
                    </span>
                  </div>
                  <ProgressBar value={goal.progress} color="var(--accent-secondary)" />
                  <div className="text-xs text-[var(--text-muted)]">
                    {goal.category} · Target {formatShortDate(goal.targetDate)}
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Total Savings Funded</span>
                <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                  {formatMoney(financeSummary.totalSavingsCurrent, settings.currency)}
                </span>
              </div>
            </div>
          </SurfaceCard>
        </motion.div>

        {/* Upcoming Schedule & Deadlines + Quick Notes */}
        <motion.div custom={8} initial="hidden" animate="visible" variants={cardVariants} className="lg:col-span-4 flex flex-col gap-5">
          <SurfaceCard>
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Upcoming Events &amp; Deadlines
              </h2>
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Calendar
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {upcomingEvents.slice(0, 3).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">{ev.title}</p>
                    <p className="text-[var(--text-muted)] font-mono tabular-nums">
                      {formatShortDate(ev.date)} · {ev.startTime}–{ev.endTime}
                    </p>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] capitalize shrink-0">
                    {ev.type}
                  </span>
                </div>
              ))}
              {upcomingDeadlines.slice(0, 2).map((dl) => (
                <div
                  key={dl.id}
                  className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)] text-xs"
                >
                  <span className="text-[var(--text-secondary)] truncate">{dl.title}</span>
                  <span className="font-mono tabular-nums text-amber-500 dark:text-amber-400 shrink-0">
                    Due {formatShortDate(dl.dueDate)}
                  </span>
                </div>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Quick Scratchpad
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">Auto-saved</span>
            </div>
            <textarea
              rows={4}
              value={settings.quickNote}
              onChange={(e) => updateSettings({ quickNote: e.target.value })}
              placeholder="Jot down quick thoughts, daily reminders, or meeting cues..."
              className="w-full flex-1 bg-transparent text-xs leading-relaxed text-[var(--text-secondary)] focus:text-[var(--text-primary)] focus:outline-none resize-none"
            />
          </SurfaceCard>
        </motion.div>
      </div>
    </PageShell>
  );
}
