import React, { useState } from 'react'
import { Plus, Check } from 'lucide-react'
import { Card, Button, Badge, Modal, GrowthRing } from '../components/UI'
import { formatCurrency, daysUntil } from '../utils'

export function Goals({ ctx }) {
  const { t, currency, goals, setGoals, loading, pushToast } = ctx
  const [contributing, setContributing] = useState(null)
  const [amount, setAmount] = useState('')

  if (loading) {
    return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-56 rounded-2xl animate-pulse" style={{ backgroundColor: t.bgAlt }} />)}</div>
  }

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: t.textMuted }}>Every goal is a ring — watch it close as you save.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map(g => {
          const pct = Math.round((g.current / g.target) * 100)
          const complete = g.current >= g.target
          const d = daysUntil(g.deadline)
          return (
            <Card key={g.id} t={t} className="flex flex-col items-center text-center gap-3">
              <GrowthRing t={t} value={g.current} max={g.target} color={complete ? t.primary : t.accent} label={`${Math.min(pct, 100)}%`} sublabel={g.emoji} size={96} />
              <div>
                <p className="font-medium text-sm" style={{ color: t.text }}>{g.name}</p>
                <p className="text-xs mt-0.5" style={{ color: t.textFaint }}>{formatCurrency(g.current, currency)} of {formatCurrency(g.target, currency)}</p>
              </div>
              {complete ? (
                <Badge t={t} tone="success"><Check size={11} />Goal reached</Badge>
              ) : (
                <Badge t={t} tone={d < 30 ? 'warning' : 'muted'}>{d > 0 ? `${d} days left` : 'Past deadline'}</Badge>
              )}
              {!complete && (
                <Button t={t} variant="soft" size="sm" onClick={() => { setContributing(g); setAmount(''); }}>
                  <Plus size={13} />Add funds
                </Button>
              )}
            </Card>
          )
        })}
      </div>

      <Modal t={t} open={!!contributing} onClose={() => setContributing(null)} title="Add funds to goal">
        {contributing && (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: t.textMuted }}>{contributing.name}</p>
            <input type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount"
              className="w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2"
              style={{ borderColor: t.border, backgroundColor: t.bg, color: t.text }} />
            <div className="flex justify-end gap-2">
              <Button t={t} variant="outline" onClick={() => setContributing(null)}>Cancel</Button>
              <Button t={t} variant="primary" onClick={() => {
                const val = Number(amount) || 0
                setGoals(cur => cur.map(g => g.id === contributing.id ? { ...g, current: Math.min(g.current + val, g.target) } : g))
                pushToast('Funds added to goal')
                setContributing(null)
              }}>Add</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}