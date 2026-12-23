export function errorHandler(error, _req, res, _next) {
  if (error?.code === 'P2002') {
    return res.status(409).json({ message: 'That email or category already exists.' })
  }

  if (['P2000', 'P2003', 'P2023', '22P02', '23503', '23514'].includes(error?.code)) {
    return res.status(400).json({ message: 'Some of the submitted information is invalid.' })
  }

  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) console.error(error)

  const message = status >= 500
    ? 'The server could not complete your request.'
    : error.message

  return res.status(status).json({ message })
}
