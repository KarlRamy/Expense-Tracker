import express from 'express'
import mongoose from 'mongoose'
import { Category, Transaction } from '../models.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute, httpError } from '../utils/http.js'
import { parseDate } from '../utils/dates.js'
import { buildTransactionQuery, validateTransactionInput } from '../utils/transactions.js'

const router = express.Router()

async function findAvailableCategory(categoryId, userId) {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw httpError(400, 'Choose a valid category.')
  }

  const category = await Category.findOne({
    _id: categoryId,
    $or: [{ userId: null }, { userId }],
  })
  if (!category) throw httpError(400, 'That category is not available to your account.')
  return category
}

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const query = buildTransactionQuery(req.user._id, req.query)
  const transactions = await Transaction.find(query)
    .populate('categoryId', 'name type')
    .sort({ transactionDate: -1, createdAt: -1 })
    .lean()

  res.json({ transactions })
}))

router.post('/', authenticate, asyncRoute(async (req, res) => {
  const { type, amount, categoryId, transactionDate, description = '' } = req.body
  validateTransactionInput(req.body)

  const category = await findAvailableCategory(categoryId, req.user._id)
  if (category.type !== type) {
    throw httpError(400, 'Choose a category that matches the transaction type.')
  }

  const transaction = await Transaction.create({
    userId: req.user._id,
    categoryId: category._id,
    type,
    amount,
    transactionDate: parseDate(transactionDate),
    description: description.trim(),
  })
  await transaction.populate('categoryId', 'name type')

  res.status(201).json(transaction)
}))

router.patch('/:id', authenticate, asyncRoute(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    userId: req.user._id,
  })
  if (!transaction) throw httpError(404, 'Transaction not found.')

  const allowedFields = ['type', 'amount', 'categoryId', 'transactionDate', 'description']
  if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
    throw httpError(400, 'Request contains an unsupported field.')
  }

  const changes = { ...transaction.toObject(), ...req.body }
  validateTransactionInput(changes)

  const categoryId = req.body.categoryId || transaction.categoryId
  const category = await findAvailableCategory(categoryId, req.user._id)
  if (category.type !== changes.type) {
    throw httpError(400, 'Choose a category that matches the transaction type.')
  }

  for (const field of allowedFields) {
    if (Object.hasOwn(req.body, field)) {
      transaction[field] = field === 'categoryId' ? category._id : req.body[field]
    }
  }

  await transaction.save()
  await transaction.populate('categoryId', 'name type')
  res.json(transaction)
}))

router.delete('/:id', authenticate, asyncRoute(async (req, res) => {
  const deleted = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  })
  if (!deleted) throw httpError(404, 'Transaction not found.')

  res.status(204).end()
}))

export default router
