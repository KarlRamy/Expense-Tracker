import express from 'express'
import { prisma } from '../database.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute, httpError } from '../utils/http.js'
import { parseDate } from '../utils/dates.js'
import {
  buildTransactionQuery,
  serializeTransaction,
  validateTransactionInput,
} from '../utils/transactions.js'
import { isValidId } from '../utils/ids.js'

const router = express.Router()

async function findAvailableCategory(categoryId, userId) {
  if (!isValidId(categoryId)) {
    throw httpError(400, 'Choose a valid category.')
  }

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      OR: [{ userId: null }, { userId }],
    },
  })
  if (!category) throw httpError(400, 'That category is not available to your account.')
  return category
}

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const transactions = await prisma.transaction.findMany({
    where: buildTransactionQuery(req.user.id, req.query),
    include: { category: true },
    orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
  })

  res.json({ transactions: transactions.map(serializeTransaction) })
}))

router.post('/', authenticate, asyncRoute(async (req, res) => {
  const { type, amount, categoryId, transactionDate, description = '' } = req.body
  validateTransactionInput(req.body)

  const category = await findAvailableCategory(categoryId, req.user.id)
  if (category.type !== type) {
    throw httpError(400, 'Choose a category that matches the transaction type.')
  }

  const transaction = await prisma.transaction.create({
    data: {
      userId: req.user.id,
      categoryId: category.id,
      type,
      amount,
      transactionDate: parseDate(transactionDate),
      description: description.trim(),
    },
    include: { category: true },
  })

  res.status(201).json(serializeTransaction(transaction))
}))

router.patch('/:id', authenticate, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw httpError(400, 'Transaction ID is invalid.')

  const transaction = await prisma.transaction.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!transaction) throw httpError(404, 'Transaction not found.')

  const allowedFields = ['type', 'amount', 'categoryId', 'transactionDate', 'description']
  if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
    throw httpError(400, 'Request contains an unsupported field.')
  }

  const changes = { ...transaction, amount: Number(transaction.amount), ...req.body }
  validateTransactionInput(changes)

  const categoryId = req.body.categoryId || transaction.categoryId
  const category = await findAvailableCategory(categoryId, req.user.id)
  if (category.type !== changes.type) {
    throw httpError(400, 'Choose a category that matches the transaction type.')
  }

  const updated = await prisma.transaction.update({
    where: { id: transaction.id },
    data: {
      type: changes.type,
      amount: changes.amount,
      categoryId: category.id,
      transactionDate: parseDate(changes.transactionDate),
      description: changes.description.trim(),
    },
    include: { category: true },
  })
  res.json(serializeTransaction(updated))
}))

router.delete('/:id', authenticate, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw httpError(400, 'Transaction ID is invalid.')
  const deleted = await prisma.transaction.deleteMany({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (!deleted.count) throw httpError(404, 'Transaction not found.')

  res.status(204).end()
}))

export default router
