import React, { useState, useMemo } from 'react'
import {
  Home, ArrowLeftRight, PiggyBank, Target, BarChart3, Landmark, Settings as SettingsIcon,
  Search, Bell, Sun, Moon, Menu, X, Command, Sparkles
} from 'lucide-react'
import { NAV_ITEMS } from '../constants'
import { daysUntil } from '../utils'

const ICON_MAP = {
  dashboard: Home, transactions: ArrowLeftRight, budgets: PiggyBank,
  goals: Target, analytics: BarChart3, accounts: Landmark, settings: SettingsIcon
}

export function Sidebar({ ctx }) {
  const { t, page, setPage } = ctx
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r px-4 py-6" style={{ backgroundColor: t.sidebar, borderColor: t.border }}>
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: t.primary }}>
          <Sparkles size={16} color="#fff" />
        </div>
        <span className="text-lg font-semibold" style={{ color: t.text }}>Finora</span>
      </div>
      <nav className="flex-1 flex flex-col gap-1">
        {NAV_ITEMS.map(item => {
          const active = page === item.id
          const Icon = ICON_MAP[item.id]
          return (
            <button key={item.id} onClick={() => setPage(item.id)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: active ? t.primarySoft : 'transparent', color: active ? t.primaryDark : t.textMuted }}>
              <Icon size={18} />{item.label}
            </button>
          )
        })}
      </nav>
      <div className="rounded-xl p-3 flex items-center gap-2" style={{ backgroundColor: t.bgAlt }}>
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold" style={{ backgroundColor: t.primary, color: '#fff' }}>ZT</div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: t.text }}>Zeph Tony</p>
          <p className="text-xs truncate" style={{ color: t.textFaint }}>Abuja, Nigeria</p>
        </div>
      </div>
    </aside>
  )
}

export function Topbar({ ctx, onMenu }) {
  const { t, themeMode, setThemeMode, bills, page, setPaletteOpen } = ctx
  const [notifOpen, setNotifOpen] = useState(false)
  const label = NAV_ITEMS.find(n => n.id === page)?.label || 'Finora'

  const notifications = useMemo(() => bills.map(b => {
    const d = daysUntil(b.dueDate)
    return { id: b.id, text: `${b.name} is due ${d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}.` }
  }), [bills])

  return (
    <header className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 border-b sticky top-0 z-20" style={{ borderColor: t.border, backgroundColor: t.bg }}>
      <div className="flex items-center gap-3">
        <button className="lg:hidden p-2 rounded-xl focus:outline-none focus-visible:ring-2" style={{ color: t.textMuted }} onClick={onMenu} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <h1 className="text-base sm:text-lg font-semibold" style={{ color: t.text }}>{label}</h1>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => setPaletteOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border focus:outline-none focus-visible:ring-2"
          style={{ borderColor: t.border, color: t.textMuted }}>
          <Search size={14} />Search<span className="px-1.5 py-0.5 rounded-md text-[10px]" style={{ backgroundColor: t.bgAlt }}>Ctrl K</span>
        </button>
        <div className="relative">
          <button onClick={() => setNotifOpen(o => !o)} className="relative p-2 rounded-xl focus:outline-none focus-visible:ring-2" style={{ color: t.textMuted }} aria-label="Notifications">
            <Bell size={19} />
            {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.error }} />}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl p-2 z-30" style={{ backgroundColor: t.card, border: `1px solid ${t.border}`, boxShadow: t.shadow }}>
              <p className="text-xs font-semibold px-2 py-1.5" style={{ color: t.textMuted }}>Notifications</p>
              {notifications.map(n => <div key={n.id} className="px-2 py-2 rounded-xl text-sm" style={{ color: t.text }}>{n.text}</div>)}
            </div>
          )}
        </div>
        <button onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
          className="p-2 rounded-xl focus:outline-none focus-visible:ring-2" style={{ color: t.textMuted }} aria-label="Toggle theme">
          {themeMode === 'light' ? <Moon size={19} /> : <Sun size={19} />}
        </button>
      </div>
    </header>
  )
}

export function BottomNav({ ctx }) {
  const { t, page, setPage } = ctx
  const items = NAV_ITEMS.slice(0, 5)
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around px-2 py-2 border-t" style={{ backgroundColor: t.sidebar, borderColor: t.border }}>
      {items.map(item => {
        const Icon = ICON_MAP[item.id]
        const active = page === item.id
        return (
          <button key={item.id} onClick={() => setPage(item.id)} className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl focus:outline-none focus-visible:ring-2" aria-label={item.label}>
            <Icon size={20} style={{ color: active ? t.primary : t.textFaint }} />
            <span className="text-[10px] font-medium" style={{ color: active ? t.primary : t.textFaint }}>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export function MobileDrawer({ ctx, onClose }) {
  const { t, page, setPage } = ctx
  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(20,23,26,0.5)' }} onClick={onClose} />
      <div className="absolute left-0 top-0 bottom-0 w-72 p-5" style={{ backgroundColor: t.sidebar }}>
        <div className="flex items-center justify-between mb-6">
          <span className="text-lg font-semibold" style={{ color: t.text }}>Finora</span>
          <button onClick={onClose} aria-label="Close menu" style={{ color: t.textMuted }}><X size={20} /></button>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(item => {
            const Icon = ICON_MAP[item.id]
            const active = page === item.id
            return (
              <button key={item.id} onClick={() => { setPage(item.id); onClose() }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium"
                style={{ backgroundColor: active ? t.primarySoft : 'transparent', color: active ? t.primaryDark : t.textMuted }}>
                <Icon size={18} />{item.label}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export function CommandPalette({ ctx, onClose }) {
  const { t, setPage, setThemeMode, themeMode } = ctx
  const [query, setQuery] = useState('')
  const actions = useMemo(() => ([
    ...NAV_ITEMS.map(n => ({ label: `Go to ${n.label}`, run: () => setPage(n.id) })),
    { label: 'Toggle theme', run: () => setThemeMode(themeMode === 'light' ? 'dark' : 'light') }
  ]), [themeMode])
  const filtered = actions.filter(a => a.label.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(20,23,26,0.5)' }} onClick={onClose} />
      <div className="relative w-full sm:max-w-md rounded-2xl p-2 animate-fadeIn" style={{ backgroundColor: t.card, border: `1px solid ${t.border}`, boxShadow: t.shadow }}>
        <div className="flex items-center gap-2 px-3 py-2 border-b" style={{ borderColor: t.border }}>
          <Command size={16} style={{ color: t.textFaint }} />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Type a command..."
            className="flex-1 bg-transparent text-sm outline-none" style={{ color: t.text }} />
        </div>
        <div className="max-h-64 overflow-y-auto py-1">
          {filtered.map((a, i) => (
            <button key={i} onClick={() => { a.run(); onClose() }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm focus:outline-none hover:opacity-80" style={{ color: t.text }}
              onMouseDown={e => e.preventDefault()}>{a.label}</button>
          ))}
          {filtered.length === 0 && <p className="px-3 py-3 text-sm" style={{ color: t.textFaint }}>No matching commands</p>}
        </div>
      </div>
    </div>
  )
}

export function ToastStack({ t, toasts }) {
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 items-end">
      {toasts.map(toast => (
        <div key={toast.id} className="px-4 py-2.5 rounded-xl text-sm font-medium animate-fadeIn"
          style={{ backgroundColor: toast.tone === 'error' ? t.errorSoft : t.primarySoft, color: toast.tone === 'error' ? t.error : t.primaryDark, boxShadow: t.shadow }}>
          {toast.message}
        </div>
      ))}
    </div>
  )
}