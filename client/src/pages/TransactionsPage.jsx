import { currency } from '../lib/constants.js'
import Icon from '../components/Icon.jsx'
import TransactionTable from '../components/TransactionTable.jsx'

function getFilteredTotals(transactions) {
  return transactions.reduce((totals, transaction) => {
    const key = transaction.type === 'INCOME' ? 'income' : 'expense'
    totals[key] += Number(transaction.amount)
    return totals
  }, { income: 0, expense: 0 })
}

function PageHeading({ onAddTransaction }) {
  return (
    <div className="page-heading">
      <div>
        <span className="form-kicker">YOUR MONEY, YOUR WAY</span>
        <h1>Transactions</h1>
        <p>Every income and expense, all in one place.</p>
      </div>
      <button className="button button-primary" onClick={onAddTransaction}>
        <Icon name="plus" size={18} /> Add transaction
      </button>
    </div>
  )
}

function TransactionFilters({ filters, categories, onChange, onApply, onClear }) {
  return (
    <section className="filter-panel">
      <form onSubmit={onApply} className="filter-form">
        <label>
          From
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => onChange({ ...filters, startDate: event.target.value })}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => onChange({ ...filters, endDate: event.target.value })}
          />
        </label>
        <label>
          Type
          <select
            value={filters.type}
            onChange={(event) => onChange({ ...filters, type: event.target.value })}
          >
            <option value="">All types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </label>
        <label>
          Category
          <select
            value={filters.category}
            onChange={(event) => onChange({ ...filters, category: event.target.value })}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name} · {category.type === 'INCOME' ? 'Income' : 'Expense'}
              </option>
            ))}
          </select>
        </label>
        <button className="button button-primary filter-apply">
          <Icon name="search" size={16} /> Filter
        </button>
        <button type="button" className="clear-filters" onClick={onClear}>Clear</button>
      </form>
    </section>
  )
}

function FilterSummary({ transactions, totals }) {
  return (
    <div className="filtered-summary">
      <div className="filtered-count">
        <span className="count-badge">{transactions.length}</span>
        {transactions.length === 1 ? 'transaction' : 'transactions'} found
      </div>
      <div className="filtered-totals">
        <span>Income <strong className="income-text">{currency.format(totals.income)}</strong></span>
        <span>Expenses <strong className="expense-text">{currency.format(totals.expense)}</strong></span>
        <span>Balance <strong>{currency.format(totals.income - totals.expense)}</strong></span>
      </div>
    </div>
  )
}

export default function TransactionsPage({
  categories,
  filters,
  transactions,
  loading,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  if (loading) return <div className="loading-line"><span /> Loading your money overview…</div>

  const totals = getFilteredTotals(transactions)

  return (
    <>
      <PageHeading onAddTransaction={onAddTransaction} />
      <TransactionFilters
        filters={filters}
        categories={categories}
        onChange={onFiltersChange}
        onApply={onApplyFilters}
        onClear={onClearFilters}
      />
      <FilterSummary transactions={transactions} totals={totals} />
      <section className="panel transactions-panel">
        <TransactionTable
          items={transactions}
          categories={categories}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
        />
      </section>
    </>
  )
}
