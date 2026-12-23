export const defaultCategories = [
  { _id: 'food', name: 'Food', type: 'EXPENSE' },
  { _id: 'transportation', name: 'Transportation', type: 'EXPENSE' },
  { _id: 'shopping', name: 'Shopping', type: 'EXPENSE' },
  { _id: 'entertainment', name: 'Entertainment', type: 'EXPENSE' },
  { _id: 'salary', name: 'Salary', type: 'INCOME' },
  { _id: 'other-expense', name: 'Other', type: 'EXPENSE' },
  { _id: 'other-income', name: 'Other', type: 'INCOME' },
]

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

export const navigationItems = [
  { name: 'Dashboard', icon: 'grid' },
  { name: 'Transactions', icon: 'list' },
  { name: 'Categories', icon: 'tag' },
]
