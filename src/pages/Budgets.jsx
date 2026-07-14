import React, { useState } from 'react'
import { AlertTriangle, Check, MoreVertical } from 'lucide-react'
import { Card, Button, Badge, Modal, ProgressBar } from '../components/UI'
import { catById } from '../constants'
import { formatCurrency } from '../utils'

export function Budgets({ ctx }) {
  const { t, currency, budgets, setBudgets, loading, pushToast } = ctx
  const [editing, setEditing] = useState(null)
  const [limitInput, setLimitInput] = useState('')

  if (loading) {
    return <div className="grid sm:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 rounded-2xl animate-pulse" style={{ backgroundColor: t.bgAlt }} />)}</div>
  }

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: t.textMuted }}>Set spending limits by category and track your progress through the month.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        {budgets.map(b => {
          const cat = catById[b.category]
          const pct = Math.round((b.spent / b.limit) * 100)
          const over = pct >= 100
          const warn = pct >= 80 && pct < 100
          const color = over ? t.error : warn ? t.warning : t.primary
          const remaining = b.limit - b.spent
          return (
            <Card key={b.id} t={t}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${cat.color}1A` }}>
                    <span style={{ color: cat.color, fontSize: 16 }}>●</span>
                  </div>
                  <span className="font-medium text-sm" style={{ color: t.text }}>{cat.name}</span>
                </div>
                <button onClick={() => { setEditing(b); setLimitInput(String(b.limit)); }} aria-label="Edit budget" style={{ color: t.textMuted }}><MoreVertical size={16} /></button>
              </div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-lg font-semibold" style={{ color: t.text }}>{formatCurrency(b.spent, currency)}</span>
                <span className="text-xs" style={{ color: t.textFaint }}>of {formatCurrency(b.limit, currency)}</span>
              </div>
              <ProgressBar t={t} value={b.spent} max={b.limit} color={color} />
              <div className="flex items-center justify-between mt-2.5">
                {over ? (
                  <Badge t={t} tone="error"><AlertTriangle size={11} />Over budget</Badge>
                ) : warn ? (
                  <Badge t={t} tone="warning">Nearly there</Badge>
                ) : (
                  <Badge t={t} tone="success"><Check size={11} />On track</Badge>
                )}
                <span className="text-xs" style={{ color: t.textFaint }}>{over ? `${formatCurrency(Math.abs(remaining), currency)} over` : `${formatCurrency(remaining, currency)} left`}</span>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal t={t} open={!!editing} onClose={() => setEditing(null)} title="Edit budget limit">
        {editing && (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: t.textMuted }}>{catById[editing.category].name}</p>
            <input type="number" min="0" value={limitInput} onChange={e => setLimitInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2"
              style={{ borderColor: t.border, backgroundColor: t.bg, color: t.text }} />
            <div className="flex justify-end gap-2">
              <Button t={t} variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button t={t} variant="primary" onClick={() => {
                setBudgets(cur => cur.map(b => b.id === editing.id ? { ...b, limit: Number(limitInput) || b.limit } : b))
                pushToast('Budget updated')
                setEditing(null)
              }}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}