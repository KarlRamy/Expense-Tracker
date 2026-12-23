import express from 'express'
import { prisma } from '../database.js'
import { transactionTypes } from '../constants.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute, httpError } from '../utils/http.js'

const router = express.Router()

router.get('/', authenticate, asyncRoute(async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { OR: [{ userId: null }, { userId: req.user.id }] },
    orderBy: [{ userId: 'asc' }, { type: 'asc' }, { name: 'asc' }],
  })

  res.json(categories.map(({ id, name, type, userId }) => ({
    _id: id,
    name,
    type,
    userId,
  })))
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
  const nameKey = normalizedName.toLowerCase()
  const duplicate = await prisma.category.findFirst({
    where: { userId: req.user.id, nameKey, type },
    select: { id: true },
  })
  if (duplicate) {
    throw httpError(409, 'You already have a category with this name and type.')
  }

  const category = await prisma.category.create({
    data: {
      userId: req.user.id,
      name: normalizedName,
      nameKey,
      type,
    },
  })
  res.status(201).json({
    _id: category.id,
    name: category.name,
    type: category.type,
    userId: category.userId,
  })
}))

export default router
