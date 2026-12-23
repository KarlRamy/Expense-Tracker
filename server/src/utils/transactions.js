import { transactionTypes } from '../constants.js'
import { parseDate, isValidTransactionDate } from './dates.js'
import { httpError } from './http.js'
import { isValidId } from './ids.js'

export function serializeTransaction(transaction) {
  return {
    _id: transaction.id,
    userId: transaction.userId,
    categoryId: transaction.category
      ? {
          _id: transaction.category.id,
          name: transaction.category.name,
          type: transaction.category.type,
        }
      : transaction.categoryId,
    type: transaction.type,
    amount: Number(transaction.amount),
    transactionDate: transaction.transactionDate.toISOString().slice(0, 10),
    description: transaction.description,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
  }
}

export function validateTransactionInput({ type, amount, transactionDate, description }) {
  if (!transactionTypes.includes(type)) {
    throw httpError(400, 'Choose income or expense.')
  }
  const amountInCents = amount * 100
  if (
    typeof amount !== 'number'
    || !Number.isFinite(amount)
    || amount <= 0
    || !Number.isSafeInteger(Math.round(amountInCents))
    || Math.abs(amountInCents - Math.round(amountInCents)) > 1e-8
  ) {
    throw httpError(400, 'Amount must be greater than zero and have at most two decimal places.')
  }
  if (!isValidTransactionDate(transactionDate)) {
    throw httpError(400, 'Enter a valid transaction date.')
  }
  if (description !== undefined && (typeof description !== 'string' || description.length > 160)) {
    throw httpError(400, 'Description must be 160 characters or fewer.')
  }
}

export function buildTransactionQuery(userId, filters) {
  const where = { userId }
  const { startDate, endDate, type, category } = filters

  const parsedStart = startDate ? parseDate(startDate) : null
  const parsedEnd = endDate ? parseDate(endDate) : null
  if (startDate && !parsedStart) throw httpError(400, 'Start date is invalid.')
  if (endDate && !parsedEnd) throw httpError(400, 'End date is invalid.')
  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    throw httpError(400, 'Start date must be on or before end date.')
  }
  if (parsedStart || parsedEnd) {
    where.transactionDate = {
      ...(parsedStart ? { gte: parsedStart } : {}),
      ...(parsedEnd ? { lte: parsedEnd } : {}),
    }
  }

  if (type) {
    if (!transactionTypes.includes(type)) throw httpError(400, 'Transaction type is invalid.')
    where.type = type
  }

  if (category) {
    if (!isValidId(category)) {
      throw httpError(400, 'Category is invalid.')
    }
    where.categoryId = category
  }

  return where
}
