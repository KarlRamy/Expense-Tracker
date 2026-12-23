import { useMemo } from 'react'
import { currency } from '../lib/constants.js'

function createEmptyMonths() {
  const today = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1)
    return {
      key: month.toISOString().slice(0, 7),
      label: month.toLocaleDateString('en-US', { month: 'short' }),
      income: 0,
      expense: 0,
    }
  })
}

export default function MonthlyChart({ overview }) {
  const months = useMemo(() => {
    if (!overview.length) return createEmptyMonths()

    return overview.map((month) => ({
      key: month.month,
      label: new Date(`${month.month}-01T12:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      }),
      income: month.income || 0,
      expense: month.expense || 0,
    }))
  }, [overview])

  const maxAmount = Math.max(
    1,
    ...months.flatMap(({ income, expense }) => [income, expense]),
  )
  const chartWidth = `${months.length * 52}px`

  return (
    <div className="chart-area">
      <div className="chart-y-labels">
        <span>{currency.format(maxAmount)}</span>
        <span>{currency.format(maxAmount * 0.66)}</span>
        <span>{currency.format(maxAmount * 0.33)}</span>
        <span>$0</span>
      </div>
      <div className="chart-content">
        <div className="chart-grid" style={{ minWidth: chartWidth }}>
          <i /><i /><i /><i />
        </div>
        <div
          className="bars"
          style={{
            minWidth: chartWidth,
            gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))`,
          }}
        >
          {months.map((month) => (
            <div className="bar-group" key={month.key}>
              <div className="bar-pair">
                <span
                  className="bar income-bar"
                  style={{ height: `${Math.max(3, month.income / maxAmount * 100)}%` }}
                  title={`Income ${currency.format(month.income)}`}
                />
                <span
                  className="bar expense-bar"
                  style={{ height: `${Math.max(3, month.expense / maxAmount * 100)}%` }}
                  title={`Expenses ${currency.format(month.expense)}`}
                />
              </div>
              <span className="bar-month">{month.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
