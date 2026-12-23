import mongoose from 'mongoose'
import { transactionTypes } from '../constants.js'
import { parseDate, isValidTransactionDate } from './dates.js'
import { httpError } from './http.js'

export function validateTransactionInput({ type, amount, transactionDate, description }) {
  if (!transactionTypes.includes(type)) {
    throw httpError(400, 'Choose income or expense.')
  }
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw httpError(400, 'Amount must be greater than zero.')
  }
  if (!isValidTransactionDate(transactionDate)) {
    throw httpError(400, 'Enter a valid transaction date.')
  }
  if (description !== undefined && (typeof description !== 'string' || description.length > 160)) {
    throw httpError(400, 'Description must be 160 characters or fewer.')
  }
}

export function buildTransactionQuery(userId, filters) {
  const query = { userId }
  const { startDate, endDate, type, category } = filters

  if (startDate || endDate) {
    const dateQuery = {}

    if (startDate) {
      dateQuery.$gte = parseDate(startDate)
      if (!dateQuery.$gte) throw httpError(400, 'Start date is invalid.')
    }

    if (endDate) {
      dateQuery.$lte = parseDate(endDate)
      if (!dateQuery.$lte) throw httpError(400, 'End date is invalid.')
      dateQuery.$lte.setUTCHours(23, 59, 59, 999)
    }

    if (dateQuery.$gte && dateQuery.$lte && dateQuery.$gte > dateQuery.$lte) {
      throw httpError(400, 'Start date must be on or before end date.')
    }

    query.transactionDate = dateQuery
  }

  if (type) {
    if (!transactionTypes.includes(type)) throw httpError(400, 'Transaction type is invalid.')
    query.type = type
  }

  if (category) {
    if (!mongoose.isValidObjectId(category)) throw httpError(400, 'Category is invalid.')
    query.categoryId = category
  }

  return query
}
