import { useState, useEffect, useCallback, useMemo } from 'react'
import { CATEGORIES, MERCHANTS, AMOUNT_RANGES, ACCOUNTS } from '../constants'
import { rand, pick, randInt } from '../utils'

function generateTransactions() {
  const txns = []
  const now = new Date()
  const expenseCats = CATEGORIES.filter(c => c.id !== 'income').map(c => c.id)
  for (let i = 0; i < 130; i++) {
    const isIncome = rand() < 0.09
    const catId = isIncome ? 'income' : pick(expenseCats)
    const daysAgo = randInt(0, 179)
    const date = new Date(now); date.setDate(date.getDate() - daysAgo)
    const [min, max] = AMOUNT_RANGES[catId]
    const amount = randInt(min, max)
    const account = pick(ACCOUNTS)
    txns.push({
      id: `txn-${i}`,
      date: date.toISOString(),
      merchant: pick(MERCHANTS[catId]),
      category: catId,
      amount: isIncome ? amount : -amount,
      accountId: account.id,
      paymentMethod: pick(['Card', 'Bank Transfer', 'Cash']),
      status: rand() < 0.06 ? 'pending' : 'completed'
    })
  }
  txns.sort((a, b) => new Date(b.date) - new Date(a.date))
  return txns
}

function generateBudgets(transactions) {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const defs = [
    { category: 'food', limit: 150000 },
    { category: 'transport', limit: 70000 },
    { category: 'entertainment', limit: 40000 },
    { category: 'shopping', limit: 100000 }
  ]
  return defs.map(d => {
    const spent = transactions
      .filter(t => t.category === d.category && t.amount < 0 && new Date(t.date) >= startOfMonth)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    return { id: `budget-${d.category}`, ...d, spent }
  })
}

function generateGoals() {
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString() }
  return [
    { id: 'goal-emergency', name: 'Emergency Fund', emoji: '\uD83D\uDEE1\uFE0F', target: 2000000, current: 950000, deadline: inDays(210) },
    { id: 'goal-laptop', name: 'New Laptop', emoji: '\uD83D\uDCBB', target: 850000, current: 620000, deadline: inDays(45) },
    { id: 'goal-vacation', name: 'Vacation', emoji: '\u2708\uFE0F', target: 1500000, current: 400000, deadline: inDays(150) },
    { id: 'goal-car', name: 'Car Down Payment', emoji: '\uD83D\uDE97', target: 8000000, current: 1200000, deadline: inDays(400) },
    { id: 'goal-education', name: 'Certification Course', emoji: '\uD83C\uDF93', target: 600000, current: 600000, deadline: inDays(-10) }
  ]
}

function generateBills() {
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString() }
  return [
    { id: 'bill-internet', name: 'Spectranet Internet', amount: 25000, dueDate: inDays(3) },
    { id: 'bill-rent', name: 'Rent', amount: 450000, dueDate: inDays(10) },
    { id: 'bill-electricity', name: 'IKEDC Electricity', amount: 18000, dueDate: inDays(1) },
    { id: 'bill-netflix', name: 'Netflix Subscription', amount: 4400, dueDate: inDays(5) }
  ]
}

const STORAGE_KEY = 'finora_state_v1'

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        page: parsed.page || 'dashboard',
        themeMode: parsed.themeMode || 'light',
        currency: parsed.currency || 'NGN',
        transactions: parsed.transactions || [],
        budgets: parsed.budgets || [],
        goals: parsed.goals || [],
        bills: parsed.bills || [],
        notifs: parsed.notifs || { bills: true, budgets: true, goals: false }
      }
    }
  } catch (e) { console.error('Failed to load state:', e) }
  const txns = generateTransactions()
  return {
    page: 'dashboard',
    themeMode: 'light',
    currency: 'NGN',
    transactions: txns,
    budgets: generateBudgets(txns),
    goals: generateGoals(),
    bills: generateBills(),
    notifs: { bills: true, budgets: true, goals: false }
  }
}

export function useFinoraState() {
  const [state, setState] = useState(loadState)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 700)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        page: state.page,
        themeMode: state.themeMode,
        currency: state.currency,
        transactions: state.transactions,
        budgets: state.budgets,
        goals: state.goals,
        bills: state.bills,
        notifs: state.notifs
      }))
    } catch (e) { console.error('Failed to save state:', e) }
  }, [state])

  const setPage = useCallback((page) => setState(s => ({ ...s, page })), [])
  const setThemeMode = useCallback((themeMode) => setState(s => ({ ...s, themeMode })), [])
  const setCurrency = useCallback((currency) => setState(s => ({ ...s, currency })), [])

  const addTransaction = useCallback((txn) => {
    setState(cur => {
      const next = [{ ...txn, id: `txn-${Date.now()}` }, ...cur.transactions]
      return { ...cur, transactions: next, budgets: generateBudgets(next) }
    })
  }, [])

  const updateTransaction = useCallback((id, patch) => {
    setState(cur => {
      const next = cur.transactions.map(x => x.id === id ? { ...x, ...patch } : x)
      return { ...cur, transactions: next, budgets: generateBudgets(next) }
    })
  }, [])

  const deleteTransaction = useCallback((id) => {
    setState(cur => {
      const next = cur.transactions.filter(x => x.id !== id)
      return { ...cur, transactions: next, budgets: generateBudgets(next) }
    })
  }, [])

  const setBudgets = useCallback((updater) => {
    setState(cur => ({ ...cur, budgets: typeof updater === 'function' ? updater(cur.budgets) : updater }))
  }, [])

  const setGoals = useCallback((updater) => {
    setState(cur => ({ ...cur, goals: typeof updater === 'function' ? updater(cur.goals) : updater }))
  }, [])

  const setNotifs = useCallback((updater) => {
    setState(cur => ({ ...cur, notifs: typeof updater === 'function' ? updater(cur.notifs) : updater }))
  }, [])

  const totals = useMemo(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const thisMonth = state.transactions.filter(t => new Date(t.date) >= startOfMonth)
    const income = thisMonth.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
    const expenses = Math.abs(thisMonth.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0))
    const balance = ACCOUNTS.filter(a => a.type !== 'investment').reduce((s, a) => s + a.balance, 0)
    const netWorth = ACCOUNTS.reduce((s, a) => s + a.balance, 0)
    return { income, expenses, balance, netWorth, savings: income - expenses }
  }, [state.transactions])

  return {
    ...state,
    loading,
    totals,
    setPage,
    setThemeMode,
    setCurrency,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setBudgets,
    setGoals,
    setNotifs
  }
}