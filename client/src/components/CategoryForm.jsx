import { useState } from 'react'
import Icon from './Icon.jsx'

export default function CategoryForm({ onClose, onSave, busy, error }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('EXPENSE')

  function handleSubmit(event) {
    event.preventDefault()
    onSave({ name: name.trim(), type })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="modal category-modal" role="dialog" aria-modal="true" aria-labelledby="category-title">
        <div className="modal-heading">
          <div>
            <span className="form-kicker">MAKE IT YOURS</span>
            <h2 id="category-title">New category</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Category name
            <input
              autoFocus
              maxLength="40"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Pet care"
            />
          </label>
          <label>
            Category type
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </label>
          {error && <div role="alert" className="form-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={busy}>
              {busy ? 'Saving…' : 'Create category'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
