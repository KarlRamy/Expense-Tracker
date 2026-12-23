import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { prisma } from '../database.js'
import { asyncRoute, httpError } from '../utils/http.js'
import { isValidId } from '../utils/ids.js'

export const authenticate = asyncRoute(async (req, _res, next) => {
  const authorization = req.get('authorization') || ''
  if (!authorization.startsWith('Bearer ')) {
    throw httpError(401, 'Please sign in to continue.')
  }

  let claims
  try {
    claims = jwt.verify(authorization.slice(7), config.jwtSecret)
  } catch {
    throw httpError(401, 'Invalid or expired token.')
  }

  if (typeof claims === 'string' || !isValidId(claims.sub) || !Number.isInteger(claims.version)) {
    throw httpError(401, 'Invalid or expired token.')
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, name: true, email: true, tokenVersion: true },
  })
  if (!user || user.tokenVersion !== claims.version) {
    throw httpError(401, 'Invalid or expired token.')
  }

  req.user = user
  next()
})
