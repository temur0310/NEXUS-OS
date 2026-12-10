import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  ProgressBar,
  Select,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { formatMoney, todayISO } from '../../utils/format';

export function IncomePage() {
  const income = usePersonalOSStore((s) => s.income);
  const addIncome = usePersonalOSStore((s) => s.addIncome);
  const deleteIncome = usePersonalOSStore((s) => s.deleteIncome);
  const currency = usePersonalOSStore((s) => s.settings.currency);

  const [modalOpen, setModalOpen] = useState(false);
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState('Salary & Retainer');
  const [recurring, setRecurring] = useState(false);
  const [notes, setNotes] = useState('');

  const totalIncome = useMemo(() => income.reduce((s, i) => s + i.amount, 0), [income]);
  const recurringTotal = useMemo(
    () => income.filter((i) => i.recurring).reduce((s, i) => s + i.amount, 0),
    [income]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!source.trim() || !val || val <= 0) return;
    addIncome({
      source: source.trim(),
      amount: val,
      date,
      category,
      recurring,
      notes: notes.trim() || undefined,
    });
    setSource('');
    setAmount('');
    setNotes('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Income"
        description="Log salaries, freelance retainers, consulting fees, and recurring revenue streams."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Income
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SurfaceCard>
          <span className="text-xs text-[var(--text-secondary)]">Total Recorded Income</span>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--accent-secondary)]">
            {formatMoney(totalIncome, currency)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <span className="text-xs text-[var(--text-secondary)]">Recurring Streams</span>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatMoney(recurringTotal, currency)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <span className="text-xs text-[var(--text-secondary)]">Entries Logged</span>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {income.length}
          </p>
        </SurfaceCard>
      </div>

      {income.length === 0 ? (
        <EmptyState
          title="No income entries yet"
          description="Record your first payout to start tracking cashflow and money distribution."
          actionLabel="Add Income"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <SurfaceCard className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Source</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Cadence</th>
                <th className="py-3 px-4 font-medium text-right">Date</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {income.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg-elevated)]/50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[var(--text-primary)]">{item.source}</div>
                    {item.notes && (
                      <div className="text-xs text-[var(--text-muted)]">{item.notes}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{item.category}</td>
                  <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                    {item.recurring ? 'Recurring' : 'One-time'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {item.date}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-sm font-medium tabular-nums text-[var(--accent-secondary)]">
                    +{formatMoney(item.amount, currency)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteIncome(item.id)}
                      aria-label="Delete income"
                      className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SurfaceCard>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Income">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Income Source</FieldLabel>
            <Input required value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. Monthly Salary" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Amount (UZS)</FieldLabel>
              <Input type="number" required min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Salary & Retainer">Salary & Retainer</option>
                <option value="Freelance">Freelance</option>
                <option value="Consulting">Consulting</option>
                <option value="Business">Business</option>
                <option value="Other">Other</option>
              </Select>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={recurring}
                  onChange={(e) => setRecurring(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Recurring monthly income
              </label>
            </div>
          </div>
          <div>
            <FieldLabel>Notes (optional)</FieldLabel>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Income</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}

export function ExpensesPage() {
  const expenses = usePersonalOSStore((s) => s.expenses);
  const budgetLimits = usePersonalOSStore((s) => s.budgetLimits);
  const addExpense = usePersonalOSStore((s) => s.addExpense);
  const deleteExpense = usePersonalOSStore((s) => s.deleteExpense);
  const updateBudgetLimit = usePersonalOSStore((s) => s.updateBudgetLimit);
  const currency = usePersonalOSStore((s) => s.settings.currency);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Cash' | 'Bank Transfer' | 'Digital Wallet'>('Card');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set([...budgetLimits.map((b) => b.category), ...expenses.map((e) => e.category)]))],
    [budgetLimits, expenses]
  );

  const filtered = useMemo(
    () => (categoryFilter === 'All' ? expenses : expenses.filter((e) => e.category === categoryFilter)),
    [expenses, categoryFilter]
  );

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return map;
  }, [expenses]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!title.trim() || !val || val <= 0) return;
    addExpense({
      title: title.trim(),
      amount: val,
      date,
      category,
      paymentMethod,
    });
    setTitle('');
    setAmount('');
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="Expenses & Budgets"
        description="Track daily spending by category and payment method against monthly budget limits."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        }
      />

      {/* Budget Limits Grid */}
      <SurfaceCard className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Monthly Category Budgets
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Click limit value to adjust (UZS)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgetLimits.map((b) => {
            const spent = spentByCategory[b.category] || 0;
            const pct = b.monthlyLimit > 0 ? Math.round((spent / b.monthlyLimit) * 100) : 0;
            const over = pct > 95;
            return (
              <div key={b.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[var(--text-primary)]">{b.category}</span>
                  <span
                    className={`font-mono tabular-nums ${
                      over ? 'text-rose-500 dark:text-rose-400' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
                <ProgressBar value={pct} color={over ? '#E11D48' : 'var(--accent)'} />
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                  <span>{formatMoney(spent, currency)} spent</span>
                  <input
                    type="number"
                    aria-label={`${b.category} monthly budget limit`}
                    value={b.monthlyLimit}
                    onChange={(e) => updateBudgetLimit(b.category, Math.max(0, Number(e.target.value)))}
                    className="w-24 bg-transparent text-right text-[var(--text-secondary)] focus:text-[var(--text-primary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      {/* Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <SurfaceCard className="p-0 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <th className="py-3 px-4 font-medium">Description</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Payment Method</th>
              <th className="py-3 px-4 font-medium text-right">Date</th>
              <th className="py-3 px-4 font-medium text-right">Amount</th>
              <th className="py-3 px-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
            {filtered.map((exp) => (
              <tr key={exp.id} className="hover:bg-[var(--bg-elevated)]/50">
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{exp.title}</td>
                <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{exp.category}</td>
                <td className="py-3 px-4 text-xs text-[var(--text-muted)]">{exp.paymentMethod}</td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {exp.date}
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  -{formatMoney(exp.amount, currency)}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => deleteExpense(exp.id)}
                    aria-label="Delete expense"
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SurfaceCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Expense">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Expense Description</FieldLabel>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Groceries" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Amount (UZS)</FieldLabel>
              <Input type="number" required min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Date</FieldLabel>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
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
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Record Expense</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
