import express from 'express'
import { Category } from '../models.js'
import { transactionTypes } from '../constants.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute, httpError } from '../utils/http.js'

const router = express.Router()

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const categories = await Category.find({
    $or: [{ userId: null }, { userId: req.user._id }],
  }).sort({ userId: 1, type: 1, name: 1 }).lean()

  res.json(categories.map(({ _id, name, type, userId }) => ({ _id, name, type, userId })))
}))

router.post('/', authenticate, asyncRoute(async (req, res) => {
  const { name, type } = req.body
  if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 40) {
    throw httpError(400, 'Category name must be between 1 and 40 characters.')
  }
  if (!transactionTypes.includes(type)) {
    throw httpError(400, 'Choose income or expense for this category.')
  }

  const normalizedName = name.trim()
  const duplicate = await Category.exists({
    userId: req.user._id,
    name: { $regex: `^${escapeRegex(normalizedName)}$`, $options: 'i' },
    type,
  })
  if (duplicate) {
    throw httpError(409, 'You already have a category with this name and type.')
  }

  const category = await Category.create({
    userId: req.user._id,
    name: normalizedName,
    type,
  })
  res.status(201).json(category)
}))

export default router
