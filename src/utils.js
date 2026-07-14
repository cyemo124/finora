import { CURRENCIES } from './constants'

export function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const rand = mulberry32(1337)
export const pick = (arr) => arr[Math.floor(rand() * arr.length)]
export const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function formatCurrency(amount, currency = 'NGN', opts = {}) {
  const c = CURRENCIES[currency] || CURRENCIES.NGN
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  try {
    const formatted = new Intl.NumberFormat(c.locale, {
      minimumFractionDigits: opts.decimals ?? 0,
      maximumFractionDigits: opts.decimals ?? 0
    }).format(abs)
    return `${sign}${c.symbol}${formatted}`
  } catch (e) {
    return `${sign}${c.symbol}${abs.toFixed(opts.decimals ?? 0)}`
  }
}

export function formatDate(d, style = 'short') {
  const date = new Date(d)
  if (style === 'short') return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (style === 'long') return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  if (style === 'month') return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  return date.toLocaleDateString()
}

export function daysUntil(d) {
  const now = new Date(); now.setHours(0, 0, 0, 0)
  const target = new Date(d); target.setHours(0, 0, 0, 0)
  return Math.round((target - now) / (1000 * 60 * 60 * 24))
}

export function cx(...args) { return args.filter(Boolean).join(' ') }