import { currency } from '../lib/constants.js'
import Icon from './Icon.jsx'

function getCategoryName(transaction, categories) {
  return transaction.categoryId?.name
    || categories.find((category) => category._id === transaction.categoryId)?.name
    || 'Other'
}

function EmptyTransactions() {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name="list" size={24} /></div>
      <h3>No transactions yet</h3>
      <p>Your money story starts with the first entry.</p>
    </div>
  )
}

export default function TransactionTable({ items, categories, onEdit, onDelete }) {
  if (!items.length) return <EmptyTransactions />

  return (
    <div className="table-scroll">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {items.map((transaction) => {
            const categoryName = getCategoryName(transaction, categories)
            const isIncome = transaction.type === 'INCOME'
            const date = new Date(`${String(transaction.transactionDate).slice(0, 10)}T12:00:00`)

            return (
              <tr key={transaction._id}>
                <td>
                  <div className="transaction-title">
                    <span className={`transaction-type-icon ${transaction.type.toLowerCase()}`}>
                      <Icon name={isIncome ? 'income' : 'expense'} size={17} />
                    </span>
                    <span>
                      <strong>{transaction.description || categoryName}</strong>
                      <small>{transaction.description ? categoryName : isIncome ? 'Income' : 'Expense'}</small>
                    </span>
                  </div>
                </td>
                <td><span className="category-chip">{categoryName}</span></td>
                <td className="date-cell">
                  {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td className={`amount-cell ${transaction.type.toLowerCase()}`}>
                  {isIncome ? '+' : '−'}{currency.format(transaction.amount)}
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      className="icon-button"
                      aria-label="Edit transaction"
                      onClick={() => onEdit(transaction)}
                    >
                      ✎
                    </button>
                    <button
                      className="icon-button delete-action"
                      aria-label="Delete transaction"
                      onClick={() => onDelete(transaction)}
                    >
                      ×
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
