import React, { useMemo } from "react";
import {
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, GrowthRing, ProgressBar } from "../components/UI";
import { TransactionRow } from "../components/TransactionRow";
import { formatCurrency, formatDate } from "../utils";

function SummaryCard({
  t,
  icon: Icon,
  label,
  value,
  currency,
  tone = "primary",
}) {
  const toneColor =
    tone === "primary"
      ? t.primary
      : tone === "accent"
        ? t.accent
        : tone === "error"
          ? t.error
          : t.warning;
  const toneSoft =
    tone === "primary"
      ? t.primarySoft
      : tone === "accent"
        ? t.accentSoft
        : tone === "error"
          ? t.errorSoft
          : t.warningSoft;
  return (
    <Card t={t} className="flex flex-col gap-3 min-w-0">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: t.textMuted }}>
          {label}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: toneSoft }}
        >
          <Icon size={15} style={{ color: toneColor }} />
        </div>
      </div>
      <p
        className="text-xl sm:text-2xl font-semibold truncate"
        style={{ color: t.text }}
      >
        {formatCurrency(value, currency)}
      </p>
    </Card>
  );
}

export function Dashboard({ ctx }) {
  const {
    t,
    totals,
    transactions,
    budgets,
    goals,
    bills,
    loading,
    setPage,
    currency,
  } = ctx;

  const chartData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--)
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    return months.map((m) => {
      const label = formatDate(m, "month");
      const inMonth = transactions.filter((tx) => {
        const d = new Date(tx.date);
        return (
          d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth()
        );
      });
      const income = inMonth
        .filter((tx) => tx.amount > 0)
        .reduce((s, tx) => s + tx.amount, 0);
      const expenses = Math.abs(
        inMonth
          .filter((tx) => tx.amount < 0)
          .reduce((s, tx) => s + tx.amount, 0),
      );
      return { label, income, expenses, net: income - expenses };
    });
  }, [transactions]);

  const recent = transactions.slice(0, 6);
  const savingsRate = totals.income
    ? Math.round((totals.savings / totals.income) * 100)
    : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl animate-pulse"
              style={{ backgroundColor: t.bgAlt }}
            />
          ))}
        </div>
        <div
          className="h-72 rounded-2xl animate-pulse"
          style={{ backgroundColor: t.bgAlt }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2
          className="text-xl sm:text-2xl font-semibold"
          style={{ color: t.text }}
        >
          Good morning, Zeph 👋
        </h2>
        <p className="text-sm mt-1" style={{ color: t.textMuted }}>
          Here is how your finances are looking today.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard
          t={t}
          icon={Wallet}
          label="Current Balance"
          value={totals.balance}
          currency={currency}
          tone="primary"
        />
        <SummaryCard
          t={t}
          icon={ArrowDownRight}
          label="Income (mo.)"
          value={totals.income}
          currency={currency}
          tone="primary"
        />
        <SummaryCard
          t={t}
          icon={ArrowUpRight}
          label="Expenses (mo.)"
          value={totals.expenses}
          currency={currency}
          tone="error"
        />
        <SummaryCard
          t={t}
          icon={PiggyBank}
          label="Savings (mo.)"
          value={totals.savings}
          currency={currency}
          tone="accent"
        />
        <SummaryCard
          t={t}
          icon={TrendingUp}
          label="Net Worth"
          value={totals.netWorth}
          currency={currency}
          tone="warning"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card t={t} className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm" style={{ color: t.text }}>
              Income vs Expenses
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={t.border}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: t.textFaint }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: t.textFaint }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: t.card,
                  border: `1px solid ${t.border}`,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(v) => formatCurrency(v, currency)}
              />
              <Bar
                dataKey="income"
                fill={t.primary}
                radius={[6, 6, 0, 0]}
                name="Income"
              />
              <Bar
                dataKey="expenses"
                fill={t.accent}
                radius={[6, 6, 0, 0]}
                name="Expenses"
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card t={t} className="flex flex-col items-center justify-center gap-3">
          <h3
            className="font-semibold text-sm self-start"
            style={{ color: t.text }}
          >
            Net Worth Growth
          </h3>
          <GrowthRing
            t={t}
            value={totals.savings > 0 ? totals.savings : 1}
            max={totals.income || 1}
            size={128}
            stroke={11}
            label={`${savingsRate}%`}
            sublabel="saved this month"
          />
          <p className="text-xs text-center" style={{ color: t.textMuted }}>
            You are keeping a healthy share of what you earn.
          </p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card t={t} className="lg:col-span-1">
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>
            Cash Flow Trend
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.primary} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={t.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" hide />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  backgroundColor: t.card,
                  border: `1px solid ${t.border}`,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(v) => formatCurrency(v, currency)}
              />
              <Area
                type="monotone"
                dataKey="net"
                stroke={t.primary}
                fill="url(#netGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card t={t}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm" style={{ color: t.text }}>
              Budget Progress
            </h3>
            <button
              onClick={() => setPage("budgets")}
              className="text-xs font-medium"
              style={{ color: t.primary }}
            >
              View all
            </button>
          </div>
          <div className="space-y-4">
            {budgets.slice(0, 3).map((b) => {
              const pct = Math.round((b.spent / b.limit) * 100);
              const color =
                pct >= 100 ? t.error : pct >= 80 ? t.warning : t.primary;
              return (
                <div key={b.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span style={{ color: t.text }}>{b.category}</span>
                    <span style={{ color: t.textFaint }}>{pct}%</span>
                  </div>
                  <ProgressBar
                    t={t}
                    value={b.spent}
                    max={b.limit}
                    color={color}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <Card t={t}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm" style={{ color: t.text }}>
              Upcoming Bills
            </h3>
          </div>
          <div className="space-y-3">
            {bills.map((b) => {
              const d = new Date(b.dueDate);
              const days = Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={b.id} className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm truncate" style={{ color: t.text }}>
                      {b.name}
                    </p>
                    <p className="text-xs" style={{ color: t.textFaint }}>
                      {days <= 0
                        ? "Due today"
                        : days === 1
                          ? "Due tomorrow"
                          : `Due in ${days} days`}
                    </p>
                  </div>
                  <span
                    className="text-sm font-medium shrink-0 ml-2"
                    style={{ color: t.text }}
                  >
                    {formatCurrency(b.amount, currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card t={t} className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm" style={{ color: t.text }}>
              Recent Transactions
            </h3>
            <button
              onClick={() => setPage("transactions")}
              className="text-xs font-medium"
              style={{ color: t.primary }}
            >
              View all
            </button>
          </div>
          <div className="space-y-1">
            {recent.map((tx) => (
              <TransactionRow
                key={tx.id}
                t={t}
                tx={tx}
                currency={currency}
                compact
              />
            ))}
          </div>
        </Card>
        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>
            Savings Goals
          </h3>
          <div className="space-y-4">
            {goals.slice(0, 3).map((g) => {
              const pct = Math.round((g.current / g.target) * 100);
              return (
                <div key={g.id} className="flex items-center gap-3">
                  <span className="text-xl">{g.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="truncate" style={{ color: t.text }}>
                        {g.name}
                      </span>
                      <span style={{ color: t.textFaint }}>{pct}%</span>
                    </div>
                    <ProgressBar
                      t={t}
                      value={g.current}
                      max={g.target}
                      color={pct >= 100 ? t.primary : t.accent}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
