import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  Select,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { offsetDateISO, todayISO } from '../../utils/format';

function computeStreak(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  let offset = 0;
  // If today isn't checked yet, still count streak ending yesterday
  if (!set.has(offsetDateISO(0)) && set.has(offsetDateISO(-1))) {
    offset = -1;
  }
  while (set.has(offsetDateISO(offset))) {
    streak++;
    offset--;
  }
  return streak;
}

export function HabitsPage() {
  const habits = usePersonalOSStore((s) => s.habits);
  const addHabit = usePersonalOSStore((s) => s.addHabit);
  const toggleHabitDate = usePersonalOSStore((s) => s.toggleHabitDate);
  const softDeleteItem = usePersonalOSStore((s) => s.softDeleteItem);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Productivity');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [targetPerWeek, setTargetPerWeek] = useState(6);

  const activeHabits = useMemo(() => habits.filter((h) => !h.deleted && !h.archived), [habits]);

  const last14Days = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const iso = offsetDateISO(i - 13);
        const d = new Date(`${iso}T12:00:00`);
        return {
          iso,
          dayNum: d.getDate(),
          weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        };
      }),
    []
  );

  const weeklyChartData = useMemo(
    () =>
      last14Days.slice(-7).map((d) => ({
        day: d.weekday,
        completed: activeHabits.filter((h) => h.completedDates.includes(d.iso)).length,
      })),
    [last14Days, activeHabits]
  );

  const today = todayISO();
  const completedToday = activeHabits.filter((h) => h.completedDates.includes(today)).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({
      name: name.trim(),
      category: category.trim() || 'Personal',
      frequency,
      targetPerWeek: Number(targetPerWeek),
    });
    setName('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Habits"
        description="Track daily and weekly routines, preserve streaks, and monitor 14-day consistency."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Habit
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SurfaceCard className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                14-Day Completion Matrix
              </h2>
              <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
                {completedToday} of {activeHabits.length} completed today
              </p>
            </div>
          </div>

          {activeHabits.length === 0 ? (
            <EmptyState
              title="No habits tracked yet"
              description="Add a daily or weekly routine to begin tracking streaks."
              actionLabel="Add Habit"
              onAction={() => setModalOpen(true)}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                    <th className="py-2 pr-4 font-medium min-w-[180px]">Habit</th>
                    {last14Days.map((d) => (
                      <th key={d.iso} className="py-2 px-1 text-center font-mono tabular-nums font-normal">
                        <div className={d.iso === today ? 'text-[var(--accent)] font-semibold' : ''}>
                          {d.dayNum}
                        </div>
                      </th>
                    ))}
                    <th className="py-2 pl-3 text-right font-medium">Streak</th>
                    <th className="py-2 pl-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {activeHabits.map((habit) => {
                    const streak = computeStreak(habit.completedDates);
                    return (
                      <tr key={habit.id} className="group">
                        <td className="py-3 pr-4">
                          <div className="text-sm font-medium text-[var(--text-primary)]">
                            {habit.name}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {habit.category} · {habit.targetPerWeek}x/week
                          </div>
                        </td>
                        {last14Days.map((d) => {
                          const done = habit.completedDates.includes(d.iso);
                          return (
                            <td key={d.iso} className="py-3 px-1 text-center">
                              <button
                                type="button"
                                onClick={() => toggleHabitDate(habit.id, d.iso)}
                                aria-label={`Toggle ${habit.name} on ${d.iso}`}
                                className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
                                  done
                                    ? 'bg-[var(--accent-secondary)] text-white'
                                    : 'bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] border border-transparent text-transparent'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                            <Flame className="w-3.5 h-3.5 text-amber-500" />
                            {streak}d
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => softDeleteItem('habits', habit.id)}
                            aria-label="Delete habit"
                            className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-4 flex flex-col">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Last 7 Days Volume
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Habits completed per day</p>
          <div className="h-56 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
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
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="var(--accent-secondary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Habit">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Habit Name</FieldLabel>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 30-min evening walk" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Frequency</FieldLabel>
              <Select value={frequency} onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly')}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Weekly Target</FieldLabel>
              <Input
                type="number"
                min={1}
                max={7}
                value={targetPerWeek}
                onChange={(e) => setTargetPerWeek(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Habit</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
