import 'dotenv/config'

const port = Number(process.env.PORT || 5000)
const jwtSecret = process.env.JWT_SECRET
const databaseUrl = process.env.DATABASE_URL

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.')
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.')
}

if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set before starting the API.')
}

export const config = {
  port,
  jwtSecret,
  databaseUrl,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
}
