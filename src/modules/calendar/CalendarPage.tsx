import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  SegmentedControl,
  Select,
  SurfaceCard,
  Textarea,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import type { CalendarEventType, Recurrence } from '../../types';
import { todayISO } from '../../utils/format';

type CalendarViewMode = 'month' | 'week' | 'day';

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function CalendarPage() {
  const calendarEvents = usePersonalOSStore((s) => s.calendarEvents);
  const tasks = usePersonalOSStore((s) => s.tasks);
  const addCalendarEvent = usePersonalOSStore((s) => s.addCalendarEvent);
  const deleteCalendarEvent = usePersonalOSStore((s) => s.deleteCalendarEvent);

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedIso, setSelectedIso] = useState(todayISO());
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [type, setType] = useState<CalendarEventType>('event');
  const [recurring, setRecurring] = useState<Recurrence>('none');
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [notes, setNotes] = useState('');

  const today = todayISO();

  const itemsByDate = useMemo(() => {
    const map: Record<
      string,
      Array<{ id: string; title: string; time: string; kind: string; isTask?: boolean }>
    > = {};

    calendarEvents
      .filter((e) => !e.deleted)
      .forEach((ev) => {
        if (!map[ev.date]) map[ev.date] = [];
        map[ev.date].push({
          id: ev.id,
          title: ev.title,
          time: `${ev.startTime}–${ev.endTime}`,
          kind: ev.type,
        });
      });

    tasks
      .filter((t) => !t.deleted && !t.archived && t.dueDate)
      .forEach((t) => {
        if (!map[t.dueDate]) map[t.dueDate] = [];
        map[t.dueDate].push({
          id: t.id,
          title: t.title,
          time: 'Task due',
          kind: 'deadline',
          isTask: true,
        });
      });

    return map;
  }, [calendarEvents, tasks]);

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday first
    const gridStart = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 42 }).map((_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return {
        date: d,
        iso: toIso(d),
        inMonth: d.getMonth() === month,
      };
    });
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const d = new Date(`${selectedIso}T12:00:00`);
    const offset = (d.getDay() + 6) % 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - offset);
    return Array.from({ length: 7 }).map((_, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      return { date: day, iso: toIso(day) };
    });
  }, [selectedIso]);

  const shiftPeriod = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (viewMode === 'month') {
      next.setMonth(next.getMonth() + dir);
      setCursorDate(next);
    } else if (viewMode === 'week') {
      const d = new Date(`${selectedIso}T12:00:00`);
      d.setDate(d.getDate() + dir * 7);
      setSelectedIso(toIso(d));
      setCursorDate(d);
    } else {
      const d = new Date(`${selectedIso}T12:00:00`);
      d.setDate(d.getDate() + dir);
      setSelectedIso(toIso(d));
      setCursorDate(d);
    }
  };

  const openAddForDate = (iso: string) => {
    setDate(iso);
    setTitle('');
    setNotes('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCalendarEvent({
      title: title.trim(),
      date,
      startTime,
      endTime,
      type,
      recurring,
      reminderMinutes: Number(reminderMinutes),
      notes: notes.trim(),
    });
    setModalOpen(false);
  };

  const selectedDayItems = itemsByDate[selectedIso] || [];

  return (
    <PageShell>
      <PageHeader
        title="Calendar"
        description="Unified schedule combining events, deep-work blocks, reminders, and task deadlines."
        actions={
          <Button onClick={() => openAddForDate(selectedIso)}>
            <Plus className="w-4 h-4" />
            New Event
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => shiftPeriod(-1)} aria-label="Previous">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const now = new Date();
              setCursorDate(now);
              setSelectedIso(today);
            }}
          >
            Today
          </Button>
          <Button variant="secondary" size="sm" onClick={() => shiftPeriod(1)} aria-label="Next">
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="ml-2 font-display text-sm font-semibold text-[var(--text-primary)]">
            {cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </div>

        <SegmentedControl<CalendarViewMode>
          value={viewMode}
          onChange={setViewMode}
          options={[
            { value: 'day', label: 'Daily' },
            { value: 'week', label: 'Weekly' },
            { value: 'month', label: 'Monthly' },
          ]}
        />
      </div>

      {viewMode === 'month' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <SurfaceCard className="xl:col-span-8 p-3 sm:p-4">
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-[var(--text-muted)] pb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="py-1 font-medium">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map(({ date: d, iso, inMonth }) => {
                const items = itemsByDate[iso] || [];
                const isToday = iso === today;
                const isSelected = iso === selectedIso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedIso(iso)}
                    className={`min-h-[78px] rounded-lg p-1.5 text-left flex flex-col justify-between border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/35'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]/60'
                    } ${!inMonth ? 'opacity-40' : ''}`}
                  >
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isToday ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {d.getDate()}
                    </span>
                    <div className="space-y-0.5 overflow-hidden">
                      {items.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          className={`text-[10px] truncate leading-tight ${
                            item.isTask
                              ? 'text-amber-500 dark:text-amber-400'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {item.title}
                        </div>
                      ))}
                      {items.length > 2 && (
                        <div className="text-[10px] font-mono text-[var(--text-muted)]">
                          +{items.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard className="xl:col-span-4 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {new Date(`${selectedIso}T12:00:00`).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  })}
                </h2>
                <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                  {selectedDayItems.length} scheduled items
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => openAddForDate(selectedIso)}>
                Add
              </Button>
            </div>

            {selectedDayItems.length === 0 ? (
              <p className="py-6 text-xs text-[var(--text-secondary)] text-center">
                No events or deadlines on this date.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono tabular-nums">
                        {item.time} · {item.kind}
                      </p>
                    </div>
                    {!item.isTask && (
                      <button
                        type="button"
                        onClick={() => deleteCalendarEvent(item.id)}
                        aria-label="Delete event"
                        className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {viewMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map(({ date: d, iso }) => {
            const items = itemsByDate[iso] || [];
            return (
              <SurfaceCard
                key={iso}
                className={`p-3.5 space-y-3 ${iso === today ? 'border-[var(--accent)]' : ''}`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
                    {d.getDate()}
                  </span>
                </div>
                <div className="space-y-2.5 min-h-[160px]">
                  {items.length === 0 ? (
                    <p className="text-[11px] text-[var(--text-muted)]">Open</p>
                  ) : (
                    items.map((item) => (
                      <div key={item.id} className="text-xs space-y-0.5">
                        <p className="font-medium text-[var(--text-primary)] leading-snug">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--text-muted)]">{item.time}</p>
                      </div>
                    ))
                  )}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {viewMode === 'day' && (
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              {new Date(`${selectedIso}T12:00:00`).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </h2>
            <Button size="sm" variant="secondary" onClick={() => openAddForDate(selectedIso)}>
              Schedule Block
            </Button>
          </div>
          {selectedDayItems.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
              Clear day. Add a deep work block or reminder to structure your schedule.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {selectedDayItems.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-[var(--accent)] w-24 shrink-0">
                      {item.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] capitalize">{item.kind}</p>
                    </div>
                  </div>
                  {!item.isTask && (
                    <button
                      type="button"
                      onClick={() => deleteCalendarEvent(item.id)}
                      className="text-xs text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Event">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Title</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Start Time</FieldLabel>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <FieldLabel>End Time</FieldLabel>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Type</FieldLabel>
              <Select value={type} onChange={(e) => setType(e.target.value as CalendarEventType)}>
                <option value="event">Event</option>
                <option value="focus">Deep Focus</option>
                <option value="deadline">Deadline</option>
                <option value="reminder">Reminder</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Recurring</FieldLabel>
              <Select value={recurring} onChange={(e) => setRecurring(e.target.value as Recurrence)}>
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Reminder (min before)</FieldLabel>
              <Input
                type="number"
                min={0}
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Notes</FieldLabel>
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add to Calendar</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
