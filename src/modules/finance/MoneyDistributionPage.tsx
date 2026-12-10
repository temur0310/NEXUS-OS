import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertCircle, CheckCircle2, Plus, Scale, Trash2 } from 'lucide-react';
import {
  Button,
  FieldLabel,
  Input,
  PageHeader,
  PageShell,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { formatMoney, generateId } from '../../utils/format';

const RULE_PALETTE = ['#34B37E', '#7C6CF0', '#5E8CEB', '#D69E5C', '#D66B8A', '#8B95A5', '#5AB2A8'];

export function MoneyDistributionPage() {
  const rules = usePersonalOSStore((s) => s.distributionRules);
  const history = usePersonalOSStore((s) => s.distributionHistory);
  const setDistributionRules = usePersonalOSStore((s) => s.setDistributionRules);
  const recordDistribution = usePersonalOSStore((s) => s.recordDistribution);
  const currency = usePersonalOSStore((s) => s.settings.currency);

  const [incomeAmount, setIncomeAmount] = useState(5000000);
  const [sourceTitle, setSourceTitle] = useState('Monthly Payout Allocation');
  const [newCategory, setNewCategory] = useState('');

  const totalPercent = rules.reduce((sum, r) => sum + Number(r.percentage || 0), 0);
  const isValid = Math.round(totalPercent * 100) / 100 === 100;

  const updateRule = (id: string, patch: Partial<{ category: string; percentage: number }>) => {
    setDistributionRules(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRule = (id: string) => {
    setDistributionRules(rules.filter((r) => r.id !== id));
  };

  const addRule = () => {
    const name = newCategory.trim() || `Category ${rules.length + 1}`;
    const remaining = Math.max(0, 100 - totalPercent);
    setDistributionRules([
      ...rules,
      {
        id: generateId(),
        category: name,
        percentage: remaining,
        color: RULE_PALETTE[rules.length % RULE_PALETTE.length],
      },
    ]);
    setNewCategory('');
  };

  const autoBalance = () => {
    if (rules.length === 0) return;
    if (totalPercent === 0) {
      const even = Math.floor(100 / rules.length);
      const remainder = 100 - even * rules.length;
      setDistributionRules(
        rules.map((r, i) => ({ ...r, percentage: even + (i === 0 ? remainder : 0) }))
      );
      return;
    }
    let running = 0;
    const scaled = rules.map((r, idx) => {
      if (idx === rules.length - 1) {
        return { ...r, percentage: Math.max(0, 100 - running) };
      }
      const nextPct = Math.round((r.percentage / totalPercent) * 100);
      running += nextPct;
      return { ...r, percentage: nextPct };
    });
    setDistributionRules(scaled);
  };

  const chartData = rules.map((r) => ({
    name: r.category,
    value: Math.round((incomeAmount * r.percentage) / 100),
    percentage: r.percentage,
    color: r.color,
  }));

  return (
    <PageShell>
      <PageHeader
        title="Money Distribution"
        description="Split incoming payouts into structured percentages with strict 100% validation and history tracking."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Calculator & Rules Editor */}
        <SurfaceCard className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Incoming Amount (UZS)</FieldLabel>
              <Input
                type="number"
                min={0}
                step={50000}
                value={incomeAmount}
                onChange={(e) => setIncomeAmount(Math.max(0, Number(e.target.value)))}
                className="font-mono tabular-nums"
              />
            </div>
            <div>
              <FieldLabel>Distribution Label</FieldLabel>
              <Input
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="e.g. December Retainer Split"
              />
            </div>
          </div>

          {/* Rules List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Allocation Rules
              </span>
              <div className="flex items-center gap-3 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono tabular-nums font-medium ${
                    isValid ? 'text-[var(--accent-secondary)]' : 'text-rose-500 dark:text-rose-400'
                  }`}
                >
                  {isValid ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  Total: {totalPercent}%
                </span>
                {!isValid && (
                  <button
                    type="button"
                    onClick={autoBalance}
                    className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    <Scale className="w-3 h-3" />
                    Rebalance to 100%
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {rules.map((rule) => {
                const allocated = Math.round((incomeAmount * rule.percentage) / 100);
                return (
                  <div
                    key={rule.id}
                    className="py-3 flex flex-wrap sm:flex-nowrap items-center gap-3"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: rule.color }}
                    />
                    <input
                      value={rule.category}
                      onChange={(e) => updateRule(rule.id, { category: e.target.value })}
                      className="flex-1 min-w-[120px] bg-transparent text-sm font-medium text-[var(--text-primary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={rule.percentage}
                        onChange={(e) =>
                          updateRule(rule.id, { percentage: Math.max(0, Number(e.target.value)) })
                        }
                        className="w-16 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-1 text-right font-mono text-xs tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <span className="text-xs text-[var(--text-muted)]">%</span>
                    </div>
                    <span className="w-36 text-right font-mono text-xs tabular-nums text-[var(--text-primary)] shrink-0">
                      {formatMoney(allocated, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRule(rule.id)}
                      aria-label={`Remove ${rule.category}`}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Add Category Rule */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New bucket name (e.g. Investments)..."
                className="text-xs py-1.5"
              />
              <Button variant="secondary" size="sm" onClick={addRule}>
                <Plus className="w-3.5 h-3.5" />
                Add Bucket
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[var(--text-muted)]">
              {isValid
                ? 'Ready to commit allocation to history.'
                : 'Adjust percentages so the sum equals exactly 100%.'}
            </span>
            <Button
              disabled={!isValid || incomeAmount <= 0}
              onClick={() => recordDistribution(sourceTitle, incomeAmount)}
            >
              Save Distribution
            </Button>
          </div>
        </SurfaceCard>

        {/* Live Donut Chart */}
        <SurfaceCard className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Visual Split Preview
            </h2>
            <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
              Base: {formatMoney(incomeAmount, currency)}
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {chartData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatMoney(Number(value ?? 0), currency)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: d.color }} />
                  <span className="text-[var(--text-secondary)]">
                    {d.name} ({d.percentage}%)
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {formatMoney(d.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      {/* Distribution History */}
      <SurfaceCard className="space-y-4">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Distribution History
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]">
          {history.map((rec) => (
            <div key={rec.id} className="py-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {rec.sourceTitle}
                </span>
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="text-[var(--text-muted)]">{rec.date}</span>
                  <span className="font-semibold text-[var(--accent-secondary)]">
                    {formatMoney(rec.totalAmount, currency)}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                {rec.allocations.map((a) => (
                  <span key={a.category} className="font-mono tabular-nums">
                    {a.category} ({a.percentage}%):{' '}
                    <span className="text-[var(--text-secondary)]">
                      {formatMoney(a.amount, currency)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </PageShell>
  );
}
