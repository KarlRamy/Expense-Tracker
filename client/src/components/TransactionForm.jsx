import { useState } from 'react'
import Icon from './Icon.jsx'

function getInitialForm(transaction, categories) {
  const type = transaction?.type || 'EXPENSE'
  return {
    type,
    amount: transaction?.amount || '',
    categoryId: transaction?.categoryId?._id
      || transaction?.categoryId
      || categories.find((category) => category.type === type)?._id
      || '',
    transactionDate: transaction?.transactionDate
      ? String(transaction.transactionDate).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    description: transaction?.description || '',
  }
}

export default function TransactionForm({
  transaction,
  categories,
  onClose,
  onSave,
  busy,
  error,
}) {
  const [form, setForm] = useState(() => getInitialForm(transaction, categories))
  const filteredCategories = categories.filter((category) => category.type === form.type)

  function changeType(type) {
    const categoryId = categories.find((category) => category.type === type)?._id || ''
    setForm((current) => ({ ...current, type, categoryId }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave({ ...form, amount: Number(form.amount) })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title">
        <div className="modal-heading">
          <div>
            <span className="form-kicker">{transaction ? 'UPDATE RECORD' : 'NEW RECORD'}</span>
            <h2 id="transaction-modal-title">
              {transaction ? 'Edit transaction' : 'Add transaction'}
            </h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="type-toggle">
            <button
              type="button"
              className={form.type === 'EXPENSE' ? 'active expense-tab' : ''}
              onClick={() => changeType('EXPENSE')}
            >
              <Icon name="expense" size={17} /> Expense
            </button>
            <button
              type="button"
              className={form.type === 'INCOME' ? 'active income-tab' : ''}
              onClick={() => changeType('INCOME')}
            >
              <Icon name="income" size={17} /> Income
            </button>
          </div>

          <label>
            Amount
            <div className="amount-input">
              <span>$</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                placeholder="0.00"
              />
            </div>
          </label>

          <div className="form-grid">
            <label>
              Category
              <select
                required
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
              >
                {filteredCategories.map((category) => (
                  <option key={category._id} value={category._id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input
                type="date"
                required
                value={form.transactionDate}
                onChange={(event) => setForm({ ...form, transactionDate: event.target.value })}
              />
            </label>
          </div>

          <label>
            Description <span className="optional">(optional)</span>
            <input
              maxLength="160"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="What was this for?"
            />
          </label>

          {error && <div role="alert" className="form-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={busy}>
              {busy ? 'Saving…' : transaction ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
