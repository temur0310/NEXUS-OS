import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  PageShell,
  ProgressBar,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { formatMoney, formatShortDate, offsetDateISO } from '../../utils/format';

export function SavingsPage() {
  const savingsGoals = usePersonalOSStore((s) => s.savingsGoals);
  const addSavingsGoal = usePersonalOSStore((s) => s.addSavingsGoal);
  const recordSavingsTransaction = usePersonalOSStore((s) => s.recordSavingsTransaction);
  const deleteSavingsGoal = usePersonalOSStore((s) => s.deleteSavingsGoal);
  const currency = usePersonalOSStore((s) => s.settings.currency);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState(offsetDateISO(180));

  const [txGoalId, setTxGoalId] = useState<string | null>(null);
  const [txType, setTxType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');

  const totalSaved = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount);
    if (!name.trim() || !target || target <= 0) return;
    addSavingsGoal({
      name: name.trim(),
      targetAmount: target,
      currentAmount: Math.max(0, Number(currentAmount) || 0),
      deadline,
    });
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setCreateOpen(false);
  };

  const handleTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!txGoalId || !amt || amt <= 0) return;
    recordSavingsTransaction(txGoalId, txType, amt, txNote.trim());
    setTxGoalId(null);
    setTxAmount('');
    setTxNote('');
  };

  return (
    <PageShell>
      <PageHeader
        title="Savings Goals"
        description="Build dedicated reserves with target deadlines, deposits, withdrawals, and audit history."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New Savings Goal
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SurfaceCard>
          <span className="text-xs text-[var(--text-secondary)]">Total Accumulated Savings</span>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[var(--accent-secondary)]">
            {formatMoney(totalSaved, currency)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <span className="text-xs text-[var(--text-secondary)]">Combined Savings Target</span>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatMoney(totalTarget, currency)}
          </p>
        </SurfaceCard>
      </div>

      {savingsGoals.length === 0 ? (
        <EmptyState
          title="No savings goals created"
          description="Create an emergency fund or purchase target to monitor your deposits over time."
          actionLabel="Create Savings Goal"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {savingsGoals.map((goal) => {
            const pct =
              goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;
            return (
              <SurfaceCard key={goal.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {goal.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono tabular-nums">
                      Deadline {formatShortDate(goal.deadline)} · {pct}% funded
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSavingsGoal(goal.id)}
                    aria-label="Delete savings goal"
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2 font-mono tabular-nums">
                    <span className="text-lg font-semibold text-[var(--text-primary)]">
                      {formatMoney(goal.currentAmount, currency)}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      of {formatMoney(goal.targetAmount, currency)}
                    </span>
                  </div>
                  <ProgressBar value={pct} color="var(--accent-secondary)" heightClass="h-2" />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setTxGoalId(goal.id);
                      setTxType('deposit');
                    }}
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    Deposit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setTxGoalId(goal.id);
                      setTxType('withdrawal');
                    }}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Withdraw
                  </Button>
                </div>

                {goal.transactions.length > 0 && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">
                      Recent Activity
                    </div>
                    {goal.transactions.slice(0, 4).map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between text-xs gap-2">
                        <span className="text-[var(--text-secondary)] truncate">{tx.note}</span>
                        <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                          <span className="text-[var(--text-muted)]">{tx.date}</span>
                          <span
                            className={
                              tx.type === 'deposit'
                                ? 'text-[var(--accent-secondary)]'
                                : 'text-rose-500 dark:text-rose-400'
                            }
                          >
                            {tx.type === 'deposit' ? '+' : '-'}
                            {formatMoney(tx.amount, currency)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Savings Goal">
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <FieldLabel>Goal Name</FieldLabel>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Emergency Fund" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel>Target Amount (UZS)</FieldLabel>
              <Input type="number" required min={1} value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Starting Amount (UZS)</FieldLabel>
              <Input type="number" min={0} value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Target Date</FieldLabel>
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Goal</Button>
          </div>
        </form>
      </Modal>

      {/* Deposit / Withdrawal Modal */}
      <Modal
        open={Boolean(txGoalId)}
        onClose={() => setTxGoalId(null)}
        title={txType === 'deposit' ? 'Record Deposit' : 'Record Withdrawal'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleTx} className="space-y-4">
          <div>
            <FieldLabel>Amount (UZS)</FieldLabel>
            <Input type="number" required min={1} value={txAmount} onChange={(e) => setTxAmount(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Note</FieldLabel>
            <Input value={txNote} onChange={(e) => setTxNote(e.target.value)} placeholder="e.g. Monthly savings transfer" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setTxGoalId(null)}>
              Cancel
            </Button>
            <Button type="submit">{txType === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdrawal'}</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}
