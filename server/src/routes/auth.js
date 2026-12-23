import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { User } from '../models.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncRoute, httpError } from '../utils/http.js'

const router = express.Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function createToken(user) {
  return jwt.sign(
    { sub: user.id, version: user.tokenVersion },
    config.jwtSecret,
    { expiresIn: '7d' },
  )
}

function serializeUser(user) {
  return { id: user.id, name: user.name, email: user.email }
}

router.post('/register', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    throw httpError(400, 'Name must be between 2 and 80 characters.')
  }
  if (typeof email !== 'string' || !emailPattern.test(email.trim()) || email.length > 254) {
    throw httpError(400, 'Enter a valid email address.')
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    throw httpError(400, 'Password must be between 8 and 72 characters.')
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (await User.exists({ email: normalizedEmail })) {
    throw httpError(409, 'An account with this email already exists.')
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 12),
  })

  res.status(201).json({ token: createToken(user), user: serializeUser(user) })
}))

router.post('/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(400, 'Enter your email and password.')
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, 'Email or password is incorrect.')
  }

  res.json({ token: createToken(user), user: serializeUser(user) })
}))

router.post('/logout', authenticate, asyncRoute(async (req, res) => {
  req.user.tokenVersion += 1
  await req.user.save()
  res.json({ message: 'Signed out.' })
}))

export default router
