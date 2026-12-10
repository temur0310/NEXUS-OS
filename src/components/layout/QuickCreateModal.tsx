import React, { useEffect, useState } from 'react';
import { Button, FieldLabel, Input, Modal, SegmentedControl, Select, Textarea } from '../ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { todayISO } from '../../utils/format';
import type { TaskPriority } from '../../types';

type CreateTab = 'task' | 'note' | 'income' | 'expense' | 'event';

export function QuickCreateModal() {
  const open = usePersonalOSStore((s) => s.quickCreateOpen);
  const defaultType = usePersonalOSStore((s) => s.quickCreateDefaultType);
  const close = usePersonalOSStore((s) => s.closeQuickCreate);
  const addTask = usePersonalOSStore((s) => s.addTask);
  const addNote = usePersonalOSStore((s) => s.addNote);
  const addIncome = usePersonalOSStore((s) => s.addIncome);
  const addExpense = usePersonalOSStore((s) => s.addExpense);
  const addCalendarEvent = usePersonalOSStore((s) => s.addCalendarEvent);

  const [tab, setTab] = useState<CreateTab>(defaultType);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Cash' | 'Bank Transfer' | 'Digital Wallet'>('Card');

  useEffect(() => {
    if (open) {
      setTab(defaultType);
      setTitle('');
      setDetails('');
      setAmount('');
      setDate(todayISO());
      setCategory(defaultType === 'expense' ? 'Food & Dining' : defaultType === 'income' ? 'Freelance' : 'Engineering');
    }
  }, [open, defaultType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (tab === 'task') {
      addTask({
        title: title.trim(),
        description: details.trim(),
        priority,
        status: 'todo',
        dueDate: date,
        category,
        tags: [],
        subtasks: [],
        recurring: 'none',
      });
    } else if (tab === 'note') {
      addNote({
        title: title.trim(),
        content: details.trim() || '# ' + title.trim(),
        category: category || 'General',
        tags: [],
        pinned: false,
      });
    } else if (tab === 'income') {
      const val = Number(amount);
      if (!val || val <= 0) return;
      addIncome({
        source: title.trim(),
        amount: val,
        date,
        category: category || 'Freelance',
        recurring: false,
        notes: details.trim(),
      });
    } else if (tab === 'expense') {
      const val = Number(amount);
      if (!val || val <= 0) return;
      addExpense({
        title: title.trim(),
        amount: val,
        date,
        category: category || 'Food & Dining',
        paymentMethod,
        notes: details.trim(),
      });
    } else if (tab === 'event') {
      addCalendarEvent({
        title: title.trim(),
        date,
        startTime,
        endTime,
        type: 'event',
        recurring: 'none',
        reminderMinutes: 15,
        notes: details.trim(),
      });
    }

    close();
  };

  return (
    <Modal open={open} onClose={close} title="Quick Create" description="Capture an item directly into your workspace.">
      <div className="mb-4">
        <SegmentedControl<CreateTab>
          value={tab}
          onChange={(next) => {
            setTab(next);
            if (next === 'expense') setCategory('Food & Dining');
            else if (next === 'income') setCategory('Freelance');
            else if (next === 'note') setCategory('Strategy');
            else setCategory('Engineering');
          }}
          options={[
            { value: 'task', label: 'Task' },
            { value: 'note', label: 'Note' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expense' },
            { value: 'event', label: 'Event' },
          ]}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel>
            {tab === 'income' ? 'Income source' : tab === 'expense' ? 'Expense title' : 'Title'}
          </FieldLabel>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              tab === 'task'
                ? 'e.g. Deploy staging migration'
                : tab === 'income'
                  ? 'e.g. Consulting invoice'
                  : tab === 'expense'
                    ? 'e.g. Groceries'
                    : 'Enter title...'
            }
          />
        </div>

        {(tab === 'income' || tab === 'expense') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Amount (UZS)</FieldLabel>
              <Input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500000"
              />
            </div>
            <div>
              <FieldLabel>Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        )}

        {tab === 'task' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Priority</FieldLabel>
              <Select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Due Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        )}

        {tab === 'expense' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Housing">Housing</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Education">Education</option>
                <option value="Tools & Software">Tools & Software</option>
                <option value="Health">Health</option>
                <option value="Transport">Transport</option>
                <option value="Personal">Personal</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Payment Method</FieldLabel>
              <Select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as 'Card' | 'Cash' | 'Bank Transfer' | 'Digital Wallet')
                }
              >
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Digital Wallet">Digital Wallet</option>
              </Select>
            </div>
          </div>
        )}

        {tab === 'income' && (
          <div>
            <FieldLabel>Category</FieldLabel>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Salary & Retainer">Salary & Retainer</option>
              <option value="Freelance">Freelance</option>
              <option value="Consulting">Consulting</option>
              <option value="Product Revenue">Product Revenue</option>
              <option value="Other">Other</option>
            </Select>
          </div>
        )}

        {tab === 'event' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Start</FieldLabel>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <FieldLabel>End</FieldLabel>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
        )}

        <div>
          <FieldLabel>{tab === 'note' ? 'Markdown Content' : 'Notes (optional)'}</FieldLabel>
          <Textarea
            rows={tab === 'note' ? 5 : 3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={tab === 'note' ? 'Write Markdown notes...' : 'Additional context...'}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit">Save Entry</Button>
        </div>
      </form>
    </Modal>
  );
}
