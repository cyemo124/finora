import React, { useMemo } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area
} from 'recharts'
import { Card, ProgressBar } from '../components/UI'
import { catById } from '../constants'
import { formatCurrency, formatDate } from '../utils'

export function Analytics({ ctx }) {
  const { t, currency, transactions, budgets, loading } = ctx

  const monthly = useMemo(() => {
    const months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) months.push(new Date(now.getFullYear(), now.getMonth() - i, 1))
    return months.map(m => {
      const label = formatDate(m, 'month')
      const inMonth = transactions.filter(tx => { const d = new Date(tx.date); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth() })
      const income = inMonth.filter(tx => tx.amount > 0).reduce((s, tx) => s + tx.amount, 0)
      const expenses = Math.abs(inMonth.filter(tx => tx.amount < 0).reduce((s, tx) => s + tx.amount, 0))
      return { label, income, expenses, savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0 }
    })
  }, [transactions])

  const categoryBreakdown = useMemo(() => {
    const map = {}
    transactions.filter(t => t.amount < 0).forEach(t => { map[t.category] = (map[t.category] || 0) + Math.abs(t.amount) })
    return Object.entries(map).map(([id, value]) => ({ name: catById[id].name, value, color: catById[id].color })).sort((a, b) => b.value - a.value)
  }, [transactions])

  const topMerchants = useMemo(() => {
    const map = {}
    transactions.filter(t => t.amount < 0).forEach(t => { map[t.merchant] = (map[t.merchant] || 0) + Math.abs(t.amount) })
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [transactions])

  if (loading) return <div className="grid sm:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: t.bgAlt }} />)}</div>

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4">
        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Monthly Spending</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} width={36} tickFormatter={v => `${Math.round(v / 1000)}k`} />
              <Tooltip contentStyle={{ backgroundColor: t.card, border: `1px solid ${t.border}`, borderRadius: 12, fontSize: 12 }} formatter={v => formatCurrency(v, currency)} />
              <Bar dataKey="expenses" fill={t.accent} radius={[6, 6, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Spending by Category</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2}>
                  {categoryBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: t.card, border: `1px solid ${t.border}`, borderRadius: 12, fontSize: 12 }} formatter={v => formatCurrency(v, currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Income Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} width={36} tickFormatter={v => `${Math.round(v / 1000)}k`} />
              <Tooltip contentStyle={{ backgroundColor: t.card, border: `1px solid ${t.border}`, borderRadius: 12, fontSize: 12 }} formatter={v => formatCurrency(v, currency)} />
              <Line type="monotone" dataKey="income" stroke={t.primary} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Savings Rate</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="srGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.accent} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: t.textFaint }} axisLine={false} tickLine={false} width={36} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: t.card, border: `1px solid ${t.border}`, borderRadius: 12, fontSize: 12 }} formatter={v => `${v}%`} />
              <Area type="monotone" dataKey="savingsRate" stroke={t.accent} fill="url(#srGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Budget Performance</h3>
          <div className="space-y-4">
            {budgets.map(b => {
              const pct = Math.round((b.spent / b.limit) * 100)
              const color = pct >= 100 ? t.error : pct >= 80 ? t.warning : t.primary
              return (
                <div key={b.id}>
                  <div className="flex justify-between text-xs mb-1.5"><span style={{ color: t.text }}>{catById[b.category].name}</span><span style={{ color: t.textFaint }}>{pct}%</span></div>
                  <ProgressBar t={t} value={b.spent} max={b.limit} color={color} />
                </div>
              )
            })}
          </div>
        </Card>

        <Card t={t}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Top Merchants</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topMerchants} layout="vertical" margin={{ left: 8 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: t.card, border: `1px solid ${t.border}`, borderRadius: 12, fontSize: 12 }} formatter={v => formatCurrency(v, currency)} />
              <Bar dataKey="value" fill={t.primary} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}