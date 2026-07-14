import React, { useState, useEffect } from 'react'
import { prefersReducedMotion, cx } from '../utils'

export function Card({ t, className, children, style, ...rest }) {
  return (
    <div className={cx('rounded-2xl p-5 sm:p-6', className)}
      style={{ backgroundColor: t.card, border: `1px solid ${t.border}`, boxShadow: t.shadow, ...style }} {...rest}>
      {children}
    </div>
  )
}

export function Button({ t, variant = 'primary', size = 'md', className, children, ...rest }) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-sm' }
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed'
  let style = {}
  if (variant === 'primary') style = { backgroundColor: t.primary, color: '#fff' }
  else if (variant === 'soft') style = { backgroundColor: t.primarySoft, color: t.primaryDark }
  else if (variant === 'outline') style = { backgroundColor: 'transparent', color: t.text, border: `1px solid ${t.border}` }
  else if (variant === 'ghost') style = { backgroundColor: 'transparent', color: t.textMuted }
  else if (variant === 'danger') style = { backgroundColor: t.errorSoft, color: t.error }
  return (
    <button className={cx(base, sizes[size], className)} style={{ ...style, ringColor: t.primary }} {...rest}>
      {children}
    </button>
  )
}

export function Badge({ t, tone = 'muted', children }) {
  const tones = {
    muted: { bg: t.bgAlt, fg: t.textMuted },
    success: { bg: t.primarySoft, fg: t.primaryDark },
    warning: { bg: t.warningSoft, fg: t.warning },
    error: { bg: t.errorSoft, fg: t.error }
  }
  const s = tones[tone]
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.fg }}>
      {children}
    </span>
  )
}

export function GrowthRing({ t, value, max, size = 88, stroke = 9, color, label, sublabel }) {
  const pct = max > 0 ? Math.min(value / max, 1) : 0
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const [dash, setDash] = useState(circ)
  useEffect(() => {
    if (prefersReducedMotion()) { setDash(circ - circ * pct); return }
    const id = requestAnimationFrame(() => setDash(circ - circ * pct))
    return () => cancelAnimationFrame(id)
  }, [pct, circ])
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.bgAlt} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color || t.primary} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dash}
          style={{ transition: prefersReducedMotion() ? 'none' : 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }} />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-sm font-semibold" style={{ color: t.text }}>{label}</span>
        {sublabel && <span className="text-[11px]" style={{ color: t.textFaint }}>{sublabel}</span>}
      </div>
    </div>
  )
}

export function ProgressBar({ t, value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  const [w, setW] = useState(prefersReducedMotion() ? pct : 0)
  useEffect(() => {
    if (prefersReducedMotion()) { setW(pct); return }
    const id = requestAnimationFrame(() => setW(pct))
    return () => cancelAnimationFrame(id)
  }, [pct])
  return (
    <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: t.bgAlt }}>
      <div className="h-full rounded-full" style={{ width: `${w}%`, backgroundColor: color, transition: 'width 900ms cubic-bezier(.22,1,.36,1)' }} />
    </div>
  )
}

export function Modal({ t, open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(20,23,26,0.5)' }} onClick={onClose} />
      <div className={cx('relative w-full rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto animate-fadeIn', wide ? 'sm:max-w-lg' : 'sm:max-w-md')}
        style={{ backgroundColor: t.card, border: `1px solid ${t.border}` }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: t.text }}>{title}</h3>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-full focus:outline-none focus-visible:ring-2" style={{ color: t.textMuted }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17.9542 4.77253C18.3056 4.42106 18.8761 4.42106 19.2276 4.77253C19.579 5.12401 19.579 5.69452 19.2276 6.04597L13.2735 12.0001L19.2276 17.9542C19.5791 18.3056 19.5791 18.8761 19.2276 19.2276C18.8761 19.5791 18.3056 19.5791 17.9542 19.2276L12.0001 13.2735L6.04595 19.2276C5.69451 19.5791 5.12399 19.579 4.77252 19.2276C4.42104 18.8761 4.42104 18.3056 4.77252 17.9542L10.7266 12.0001L4.77252 6.04597C4.42104 5.6945 4.42104 5.124 4.77252 4.77253C5.12399 4.42107 5.69448 4.42106 6.04595 4.77253L12.0001 10.7266L17.9542 4.77253Z" fill="currentColor"/></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ t, icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: t.bgAlt }}>
        <Icon size={24} style={{ color: t.textFaint }} />
      </div>
      <p className="font-medium mb-1" style={{ color: t.text }}>{title}</p>
      <p className="text-sm mb-4" style={{ color: t.textMuted }}>{subtitle}</p>
      {action}
    </div>
  )
}

export function Skeleton({ t, className }) {
  return <div className={cx('rounded-lg animate-pulse', className)} style={{ backgroundColor: t.bgAlt }} />
}

export function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(prefersReducedMotion() ? target : 0)
  useEffect(() => {
    if (prefersReducedMotion()) { setVal(target); return }
    let raf; let start = null
    const from = 0
    const step = (ts) => {
      if (start === null) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setVal(from + (target - from) * eased)
      if (progress < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => raf && cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}