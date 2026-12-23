import express from 'express'
import { Transaction } from '../models.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute } from '../utils/http.js'

const router = express.Router()

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const userId = req.user._id
  const [totalRows, recentTransactions, monthlyRows] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.find({ userId })
      .populate('categoryId', 'name type')
      .sort({ transactionDate: -1, createdAt: -1 })
      .limit(5)
      .lean(),
    Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: '%Y-%m', date: '$transactionDate' } },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
    ]),
  ])

  const totals = { income: 0, expense: 0 }
  for (const row of totalRows) {
    totals[row._id === 'INCOME' ? 'income' : 'expense'] = row.total
  }

  const monthlyOverviewByMonth = new Map()
  for (const row of monthlyRows) {
    const month = monthlyOverviewByMonth.get(row._id.month) || {
      month: row._id.month,
      income: 0,
      expense: 0,
    }
    month[row._id.type === 'INCOME' ? 'income' : 'expense'] = row.total
    monthlyOverviewByMonth.set(row._id.month, month)
  }

  const monthlyOverview = [...monthlyOverviewByMonth.values()]
    .sort((first, second) => first.month.localeCompare(second.month))

  res.json({
    totals: { ...totals, balance: totals.income - totals.expense },
    recentTransactions,
    monthlyOverview,
  })
}))

export default router
