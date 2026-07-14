import React from 'react'
import { Edit2, Trash2 } from 'lucide-react'
import { Badge } from './UI'
import { catById } from '../constants'
import { formatCurrency, formatDate } from '../utils'

export function TransactionRow({ t, tx, currency, compact, onEdit, onDelete }) {
  const cat = catById[tx.category]
  const isIncome = tx.amount > 0
  return (
    <div className="flex items-center gap-3 py-2.5 group">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cat.color}1A` }}>
        <span style={{ color: cat.color, fontSize: 14 }}>●</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: t.text }}>{tx.merchant}</p>
        <p className="text-xs truncate" style={{ color: t.textFaint }}>{cat.name} · {formatDate(tx.date)}</p>
      </div>
      {tx.status === 'pending' && <Badge t={t} tone="warning">Pending</Badge>}
      <span className="text-sm font-semibold shrink-0" style={{ color: isIncome ? t.primary : t.text }}>
        {isIncome ? '+' : ''}{formatCurrency(tx.amount, currency)}
      </span>
      {!compact && onEdit && onDelete && (
        <div className="hidden sm:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(tx)} aria-label="Edit transaction" className="p-1.5 rounded-lg focus:outline-none focus-visible:ring-2" style={{ color: t.textMuted }}><Edit2 size={14} /></button>
          <button onClick={() => onDelete(tx)} aria-label="Delete transaction" className="p-1.5 rounded-lg focus:outline-none focus-visible:ring-2" style={{ color: t.error }}><Trash2 size={14} /></button>
        </div>
      )}
    </div>
  )
}