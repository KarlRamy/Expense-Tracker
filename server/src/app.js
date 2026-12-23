import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config } from './config.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRouter from './routes/auth.js'
import categoriesRouter from './routes/categories.js'
import dashboardRouter from './routes/dashboard.js'
import transactionsRouter from './routes/transactions.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: config.clientOrigin }))
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/transactions', transactionsRouter)
app.use(errorHandler)
