import { currency } from '../lib/constants.js'
import Icon from '../components/Icon.jsx'
import MetricCard from '../components/MetricCard.jsx'
import MonthlyChart from '../components/MonthlyChart.jsx'
import TransactionTable from '../components/TransactionTable.jsx'

function DashboardLoading() {
  return <div className="loading-line"><span /> Loading your money overview…</div>
}

function PageHeading({ firstName, onAddTransaction }) {
  return (
    <div className="page-heading">
      <div>
        <span className="form-kicker">YOUR FINANCIAL SNAPSHOT</span>
        <h1>Good to see you, {firstName}<span className="heading-wave"> ✦</span></h1>
        <p>Here’s how things are looking with your money.</p>
      </div>
      <button className="button button-primary" onClick={onAddTransaction}>
        <Icon name="plus" size={18} /> Add transaction
      </button>
    </div>
  )
}

function BalancePanel({ totals }) {
  return (
    <article className="panel balance-panel">
      <div className="panel-heading">
        <div>
          <h2>Your balance</h2>
          <p>A little perspective goes a long way.</p>
        </div>
        <span className="balance-icon"><Icon name="wallet" size={18} /></span>
      </div>
      <div className="balance-amount">{currency.format(totals.balance || 0)}</div>
      <span className="balance-caption">Available balance</span>
      <div className="balance-divider" />
      <div className="balance-row">
        <span><i className="balance-dot income-dot" />Money in</span>
        <strong>{currency.format(totals.income || 0)}</strong>
      </div>
      <div className="balance-row">
        <span><i className="balance-dot expense-dot" />Money out</span>
        <strong>{currency.format(totals.expense || 0)}</strong>
      </div>
      <div className="balance-note"><span>✦</span> Every dollar has a story. Keep yours in view.</div>
    </article>
  )
}

export default function DashboardPage({
  dashboard,
  user,
  categories,
  loading,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onShowTransactions,
}) {
  if (loading) return <DashboardLoading />

  const firstName = user?.name?.trim().split(/\s+/)[0]
  const totals = dashboard.totals || { income: 0, expense: 0, balance: 0 }

  return (
    <>
      <PageHeading firstName={firstName || 'there'} onAddTransaction={onAddTransaction} />
      <section className="metrics-grid">
        <MetricCard icon="income" color="green" label="Total income" amount={totals.income} note="Across all time" />
        <MetricCard icon="expense" color="coral" label="Total expenses" amount={totals.expense} note="Across all time" />
        <MetricCard icon="wallet" color="purple" label="Current balance" amount={totals.balance} note="Income minus expenses" />
      </section>

      <section className="dashboard-grid">
        <article className="panel overview-panel">
          <div className="panel-heading">
            <div>
              <h2>Money overview</h2>
              <p>Your income and expenses, month by month.</p>
            </div>
            <span className="period-pill">Monthly overview</span>
          </div>
          <div className="chart-legend">
            <span><i className="legend-income" /> Income</span>
            <span><i className="legend-expense" /> Expenses</span>
          </div>
          <MonthlyChart overview={dashboard.monthlyOverview || []} />
        </article>
        <BalancePanel totals={totals} />
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent transactions</h2>
            <p>Your latest money moves.</p>
          </div>
          <button className="text-button" onClick={onShowTransactions}>
            See all <Icon name="chevron" size={15} />
          </button>
        </div>
        <TransactionTable
          items={dashboard.recentTransactions || []}
          categories={categories}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
        />
      </section>
    </>
  )
}
