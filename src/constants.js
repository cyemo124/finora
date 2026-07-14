export const THEME = {
  light: {
    bg: '#FAF9F6', bgAlt: '#F2F1EC', card: '#FFFFFF', border: '#E7E4DC',
    text: '#1C2321', textMuted: '#6B7280', textFaint: '#9CA3AF',
    primary: '#059669', primaryDark: '#047857', primarySoft: '#D6F3E6',
    accent: '#6366F1', accentSoft: '#E4E4FB',
    success: '#059669', warning: '#D97706', warningSoft: '#FEF3C7',
    error: '#DC2626', errorSoft: '#FDE3E1', sidebar: '#FFFFFF',
    shadow: '0 1px 2px rgba(28,35,33,0.04), 0 8px 24px rgba(28,35,33,0.05)'
  },
  dark: {
    bg: '#14171A', bgAlt: '#191D20', card: '#1D2226', border: '#2B3136',
    text: '#F2F3F1', textMuted: '#9AA2A6', textFaint: '#6C7377',
    primary: '#34D399', primaryDark: '#10B981', primarySoft: '#123528',
    accent: '#A5B4FC', accentSoft: '#25293F',
    success: '#34D399', warning: '#FBBF24', warningSoft: '#3A2E13',
    error: '#F87171', errorSoft: '#3A1D1B', sidebar: '#181C1F',
    shadow: '0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.35)'
  }
}

export const CURRENCIES = {
  NGN: { symbol: '\u20A6', locale: 'en-NG', code: 'NGN' },
  USD: { symbol: '$', locale: 'en-US', code: 'USD' },
  EUR: { symbol: '\u20AC', locale: 'en-IE', code: 'EUR' },
  GBP: { symbol: '\u00A3', locale: 'en-GB', code: 'GBP' }
}

export const CATEGORIES = [
  { id: 'food', name: 'Food & Dining', color: '#059669' },
  { id: 'transport', name: 'Transportation', color: '#6366F1' },
  { id: 'shopping', name: 'Shopping', color: '#EC4899' },
  { id: 'entertainment', name: 'Entertainment', color: '#8B5CF6' },
  { id: 'bills', name: 'Bills & Utilities', color: '#D97706' },
  { id: 'health', name: 'Health', color: '#EF4444' },
  { id: 'education', name: 'Education', color: '#0EA5E9' },
  { id: 'travel', name: 'Travel', color: '#14B8A6' },
  { id: 'income', name: 'Income', color: '#059669' }
]

export const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]))

export const MERCHANTS = {
  food: ['Chicken Republic', "Domino's Pizza", 'Terra Kulture Cafe', 'Shoprite Groceries', 'Jollof House', 'Cold Stone Creamery'],
  transport: ['Uber', 'Bolt', 'Total Filling Station', 'Lagos BRT', 'ParkWell Garage'],
  shopping: ['Jumia', 'Konga', 'Zara', 'Palmchat Store', 'Slot Mobile'],
  entertainment: ['Netflix', 'Spotify', 'Cinemax IMAX', 'PlayStation Store', 'Showmax'],
  bills: ['IKEDC Electricity', 'Spectranet Internet', 'MTN Airtime', 'DSTV Subscription', 'Water Corporation'],
  health: ['Reddington Hospital', 'MedPlus Pharmacy', 'Fitness Republic Gym', 'LifeCare Clinic'],
  education: ['Coursera', 'Udemy', 'Bookville Store', 'ALX Africa'],
  travel: ['Air Peace', 'Uber to Airport', 'Eko Hotel', 'Booking.com'],
  income: ['Acme Corp Payroll', 'Freelance Client \u2013 Upwork', 'Dividend Payout', 'Side Project Invoice']
}

export const AMOUNT_RANGES = {
  food: [2500, 22000], transport: [1500, 18000], shopping: [5000, 95000],
  entertainment: [2000, 15000], bills: [4000, 60000], health: [3000, 45000],
  education: [5000, 40000], travel: [10000, 180000], income: [180000, 950000]
}

export const ACCOUNTS = [
  { id: 'checking', name: 'Main Checking', type: 'checking', institution: 'GTBank', balance: 1284500 },
  { id: 'savings', name: 'Savings Account', type: 'savings', institution: 'Kuda', balance: 3260000 },
  { id: 'investment', name: 'Investment Account', type: 'investment', institution: 'Bamboo', balance: 2140000 },
  { id: 'wallet', name: 'Cash Wallet', type: 'cash', institution: 'Cash', balance: 42500 }
]

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'goals', label: 'Goals' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'settings', label: 'Settings' }
]