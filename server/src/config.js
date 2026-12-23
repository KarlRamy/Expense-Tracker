import 'dotenv/config'

const port = Number(process.env.PORT || 5000)
const jwtSecret = process.env.JWT_SECRET
const mongoUri = process.env.MONGODB_URI

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.')
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.')
}

if (!mongoUri) {
  throw new Error('MONGODB_URI must be set before starting the API.')
}

export const config = {
  port,
  jwtSecret,
  mongoUri,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
}
