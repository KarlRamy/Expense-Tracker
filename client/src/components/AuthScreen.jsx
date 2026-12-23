import { useState } from 'react'
import { request } from '../lib/api.js'
import Brand from './Brand.jsx'
import Icon from './Icon.jsx'

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const { token, user } = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(form),
      })
      onAuth(token, user)
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleMode() {
    setError('')
    setMode((currentMode) => currentMode === 'login' ? 'register' : 'login')
  }

  return (
    <main className="auth-page">
      <section className="auth-promo">
        <Brand />
        <div className="promo-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR MONEY, IN FOCUS</div>
          <h1>A clearer path<br />to your <em>money goals.</em></h1>
          <p>One calm place to understand your spending, celebrate progress, and feel good about what comes next.</p>
          <div className="promo-preview">
            <div className="preview-head">
              <span>Monthly overview</span>
              <span className="preview-period">This year <Icon name="down" size={13} /></span>
            </div>
            <div className="preview-total">$8,420 <span>+12.8%</span></div>
            <svg viewBox="0 0 500 125" role="img" aria-label="Sample income and expense overview">
              <path d="M0 94 C45 89 56 60 97 71 S151 96 190 58 S243 54 277 72 S325 77 363 39 S420 65 455 31 S482 38 500 12" fill="none" stroke="#3ed6a3" strokeWidth="3" />
              <path d="M0 111 C42 101 62 108 99 97 S151 107 190 83 S243 91 277 101 S325 89 363 68 S421 86 455 69 S483 74 500 57" fill="none" stroke="#7180ff" strokeWidth="3" />
            </svg>
            <div className="preview-months">
              <span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span>
            </div>
          </div>
        </div>
        <div className="auth-foot">A little more clarity. A lot more confidence.</div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><Brand /></div>
          <span className="form-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
          <h2>{mode === 'login' ? 'Sign in to PocketPath' : 'Create your account'}</h2>
          <p className="form-intro">
            {mode === 'login'
              ? 'Your finances, right where you left them.'
              : 'Start building a healthier relationship with your money.'}
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <label>
                Full name
                <input
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength="8"
                required
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="At least 8 characters"
              />
            </label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary auth-submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
              <Icon name="chevron" size={17} />
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? 'New to PocketPath?' : 'Already have an account?'}
            <button onClick={toggleMode}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button>
          </p>
          <div className="privacy-note"><span>✓</span> Your financial data is private and secure.</div>
        </div>
      </section>
    </main>
  )
}
