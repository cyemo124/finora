import React, { useState } from 'react'
import { Card, Button } from '../components/UI'
import { CURRENCIES } from '../constants'

export function SettingsPage({ ctx }) {
  const { t, themeMode, setThemeMode, currency, setCurrency, pushToast, notifs, setNotifs } = ctx
  return (
    <div className="max-w-xl space-y-4">
      <Card t={t}>
        <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Appearance</h3>
        <div className="flex gap-2">
          {['light', 'dark'].map(m => (
            <button key={m} onClick={() => setThemeMode(m)} className="flex-1 py-2.5 rounded-xl text-sm font-medium border capitalize"
              style={{ borderColor: themeMode === m ? t.primary : t.border, color: themeMode === m ? t.primaryDark : t.textMuted, backgroundColor: themeMode === m ? t.primarySoft : 'transparent' }}>
              {m}
            </button>
          ))}
        </div>
      </Card>
      <Card t={t}>
        <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Currency</h3>
        <select value={currency} onChange={e => setCurrency(e.target.value)} className="w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2" style={{ borderColor: t.border, backgroundColor: t.bg, color: t.text }}>
          {Object.keys(CURRENCIES).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <p className="text-xs mt-2" style={{ color: t.textFaint }}>Changes formatting only — no live conversion rates.</p>
      </Card>
      <Card t={t}>
        <h3 className="font-semibold text-sm mb-4" style={{ color: t.text }}>Notifications</h3>
        <div className="space-y-3">
          {Object.entries(notifs).map(([key, value]) => (
            <label key={key} className="flex items-center justify-between text-sm capitalize" style={{ color: t.text }}>
              {key} alerts
              <input type="checkbox" checked={value} onChange={e => setNotifs({ ...notifs, [key]: e.target.checked })} />
            </label>
          ))}
        </div>
      </Card>
      <Card t={t}>
        <h3 className="font-semibold text-sm mb-2" style={{ color: t.text }}>Demo data</h3>
        <p className="text-xs mb-3" style={{ color: t.textFaint }}>This restores the original seeded transactions, budgets, and goals.</p>
        <Button t={t} variant="outline" onClick={() => { pushToast('Demo data reset'); window.location.reload(); }}>Reset Demo Data</Button>
      </Card>
    </div>
  )
}