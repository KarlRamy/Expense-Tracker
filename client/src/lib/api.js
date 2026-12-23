const API_URL = import.meta.env.VITE_API_URL || ''

export async function request(path, { token, ...options } = {}) {
  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('PocketPath API is unavailable. Start the server from the server folder and make sure MongoDB is running.')
  }

  const payload = await response.json().catch(() => ({}))
  if (response.status === 502 || response.status === 503) {
    throw new Error('PocketPath API is unavailable. Start the server from the server folder and make sure MongoDB is running.')
  }
  if (!response.ok) {
    throw new Error(payload.message || 'Something went wrong. Please try again.')
  }

  return payload
}
