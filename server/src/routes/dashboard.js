import express from 'express'
import { prisma } from '../database.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute } from '../utils/http.js'
import { serializeTransaction } from '../utils/transactions.js'

const router = express.Router()

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const userId = req.user.id
  const [totalRows, recentTransactions, monthlyRows] = await Promise.all([
    prisma.transaction.groupBy({
      by: ['type'],
      where: { userId },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
      take: 5,
    }),
    prisma.$queryRaw`
      SELECT to_char(transaction_date, 'YYYY-MM') AS month,
             type::text AS type,
             SUM(amount)::float8 AS total
      FROM transactions
      WHERE user_id = CAST(${userId} AS uuid)
      GROUP BY month, type
      ORDER BY month
    `,
  ])

  const totals = { income: 0, expense: 0 }
  for (const row of totalRows) {
    totals[row.type === 'INCOME' ? 'income' : 'expense'] = Number(row._sum.amount || 0)
  }

  const monthlyOverviewByMonth = new Map()
  for (const row of monthlyRows) {
    const month = monthlyOverviewByMonth.get(row.month) || {
      month: row.month,
      income: 0,
      expense: 0,
    }
    month[row.type === 'INCOME' ? 'income' : 'expense'] = Number(row.total)
    monthlyOverviewByMonth.set(row.month, month)
  }

  const monthlyOverview = [...monthlyOverviewByMonth.values()]
    .sort((first, second) => first.month.localeCompare(second.month))

  res.json({
    totals: { ...totals, balance: totals.income - totals.expense },
    recentTransactions: recentTransactions.map(serializeTransaction),
    monthlyOverview,
  })
}))

export default router
