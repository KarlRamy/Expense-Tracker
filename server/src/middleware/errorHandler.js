import mongoose from 'mongoose'

export function errorHandler(error, _req, res, _next) {
  if (error?.code === 11000) {
    return res.status(409).json({ message: 'That email or category already exists.' })
  }

  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Some of the submitted information is invalid.' })
  }

  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) console.error(error)

  const message = status >= 500
    ? 'The server could not complete your request.'
    : error.message

  return res.status(status).json({ message })
}
