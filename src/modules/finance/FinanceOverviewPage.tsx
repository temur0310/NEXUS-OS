import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Plus } from 'lucide-react';
import {
  AnimatedNumber,
  Button,
  PageHeader,
  PageShell,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { formatCompactMoney, formatMoney } from '../../utils/format';

const CHART_COLORS = ['#7C6CF0', '#34B37E', '#5E8CEB', '#D69E5C', '#D66B8A', '#8B95A5'];

export function FinanceOverviewPage() {
  const navigate = useNavigate();
  const income = usePersonalOSStore((s) => s.income);
  const expenses = usePersonalOSStore((s) => s.expenses);
  const savingsGoals = usePersonalOSStore((s) => s.savingsGoals);
  const currency = usePersonalOSStore((s) => s.settings.currency);
  const openQuickCreate = usePersonalOSStore((s) => s.openQuickCreate);

  const totals = useMemo(() => {
    const totalIncome = income.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSavings = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
    const balance = totalIncome - totalExpenses + totalSavings;
    const netCashflow = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round((netCashflow / totalIncome) * 100) : 0;
    return { totalIncome, totalExpenses, totalSavings, balance, netCashflow, savingsRate };
  }, [income, expenses, savingsGoals]);

  const expenseBreakdown = useMemo(() => {
    const byCat: Record<string, number> = {};
    expenses.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + e.amount;
    });
    return Object.entries(byCat)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const monthlyComparison = useMemo(() => {
    const map: Record<string, { month: string; income: number; expenses: number }> = {};
    const addKey = (dateIso: string) => {
      const key = dateIso.slice(0, 7);
      if (!map[key]) {
        const d = new Date(`${key}-15T12:00:00`);
        map[key] = {
          month: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          income: 0,
          expenses: 0,
        };
      }
      return map[key];
    };

    income.forEach((i) => {
      addKey(i.date).income += i.amount;
    });
    expenses.forEach((e) => {
      addKey(e.date).expenses += e.amount;
    });

    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  }, [income, expenses]);

  return (
    <PageShell>
      <PageHeader
        title="Finance Overview"
        description={`Unified view of cashflow, balances, expense structure, and savings reserves (${currency}).`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => navigate('/finance/distribution')}>
              Money Distribution
            </Button>
            <Button size="sm" onClick={() => openQuickCreate('expense')}>
              <Plus className="w-3.5 h-3.5" />
              Log Transaction
            </Button>
          </>
        }
      />

      {/* Financial KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Current Balance',
            val: totals.balance,
            meta: `${totals.savingsRate}% net retention ratio`,
            color: 'text-[var(--text-primary)]',
            to: '/finance/savings',
          },
          {
            label: 'Total Income',
            val: totals.totalIncome,
            meta: `${income.length} logged inflows`,
            color: 'text-[var(--accent-secondary)]',
            to: '/finance/income',
          },
          {
            label: 'Total Expenses',
            val: totals.totalExpenses,
            meta: `${expenses.length} tracked entries`,
            color: 'text-[var(--text-primary)]',
            to: '/finance/expenses',
          },
          {
            label: 'Total Savings',
            val: totals.totalSavings,
            meta: `${savingsGoals.length} active reserves`,
            color: 'text-[var(--accent)]',
            to: '/finance/savings',
          },
        ].map((card) => (
          <SurfaceCard key={card.label} interactive onClick={() => navigate(card.to)}>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>{card.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            </div>
            <div className={`mt-2 text-xl font-semibold ${card.color}`}>
              <AnimatedNumber value={card.val} formatter={(n) => formatMoney(n, currency)} />
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{card.meta}</p>
          </SurfaceCard>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SurfaceCard className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Income vs Expenses
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Monthly cashflow comparison</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparison} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactMoney(v, currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatMoney(Number(value ?? 0), currency)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="income" name="Income" fill="#34B37E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#7C6CF0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-5">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Expense Category Breakdown
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Distribution across spending groups</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {expenseBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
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
          <div className="mt-3 space-y-2">
            {expenseBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="text-[var(--text-secondary)] truncate">{item.name}</span>
                </div>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {formatMoney(item.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </PageShell>
  );
}
