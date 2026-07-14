import React from 'react'
import { Wallet, Landmark } from 'lucide-react'
import { Card, Badge } from '../components/UI'
import { TransactionRow } from '../components/TransactionRow'
import { ACCOUNTS } from '../constants'
import { formatCurrency } from '../utils'

export function Accounts({ ctx }) {
  const { t, currency, transactions } = ctx
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {ACCOUNTS.map(a => {
        const recent = transactions.filter(tx => tx.accountId === a.id).slice(0, 3)
        return (
          <Card key={a.id} t={t}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: t.primarySoft }}>
                  {a.type === 'cash' ? <Wallet size={16} style={{ color: t.primaryDark }} /> : <Landmark size={16} style={{ color: t.primaryDark }} />}
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color: t.text }}>{a.name}</p>
                  <p className="text-xs" style={{ color: t.textFaint }}>{a.institution}</p>
                </div>
              </div>
              <Badge t={t} tone="muted">{a.type}</Badge>
            </div>
            <p className="text-2xl font-semibold mb-4" style={{ color: t.text }}>{formatCurrency(a.balance, currency)}</p>
            <p className="text-xs font-medium mb-2" style={{ color: t.textFaint }}>Recent activity</p>
            <div className="space-y-1">
              {recent.length === 0 && <p className="text-xs" style={{ color: t.textFaint }}>No recent activity</p>}
              {recent.map(tx => <TransactionRow key={tx.id} t={t} tx={tx} currency={currency} compact />)}
            </div>
          </Card>
        )
      })}
    </div>
  )
}