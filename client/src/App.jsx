import { useCallback, useEffect, useState } from 'react'
import { request } from './lib/api.js'
import { defaultCategories } from './lib/constants.js'
import AuthScreen from './components/AuthScreen.jsx'
import AppShell from './components/AppShell.jsx'
import CategoryForm from './components/CategoryForm.jsx'
import TransactionForm from './components/TransactionForm.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'
import './App.css'

const emptyDashboard = {
  totals: { income: 0, expense: 0, balance: 0 },
  recentTransactions: [],
  monthlyOverview: [],
}

const emptyFilters = { startDate: '', endDate: '', type: '', category: '' }

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('pocketpath-user') || 'null')
  } catch {
    return null
  }
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('pocketpath-token'))
  const [user, setUser] = useState(getStoredUser)
  const [page, setPage] = useState('Dashboard')
  const [dashboard, setDashboard] = useState(emptyDashboard)
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState(defaultCategories)
  const [filters, setFilters] = useState(emptyFilters)
  const [modal, setModal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboardAndCategories = useCallback(async (authToken) => {
    const [dashboardData, categoryData] = await Promise.all([
      request('/dashboard', { token: authToken }),
      request('/categories', { token: authToken }),
    ])
    setDashboard(dashboardData)
    setCategories(categoryData)
  }, [])

  const loadTransactions = useCallback(async (authToken, activeFilters = {}) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(activeFilters)) {
      if (value) params.set(key, value)
    }

    const query = params.size ? `?${params}` : ''
    const { transactions: results } = await request(`/transactions${query}`, { token: authToken })
    setTransactions(results)
  }, [])

  useEffect(() => {
    if (!token) return undefined

    let active = true
    setLoading(true)

    Promise.all([
      loadDashboardAndCategories(token),
      loadTransactions(token),
    ])
      .catch((issue) => {
        if (!active) return
        if (issue.message === 'Invalid or expired token.') {
          logout()
        } else {
          setError(issue.message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, loadDashboardAndCategories, loadTransactions])

  useEffect(() => {
    if (!notice) return undefined

    const timeout = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  async function refreshData() {
    await Promise.all([
      loadDashboardAndCategories(token),
      loadTransactions(token, filters),
    ])
  }

  function handleAuth(newToken, newUser) {
    localStorage.setItem('pocketpath-token', newToken)
    localStorage.setItem('pocketpath-user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  function logout() {
    if (token) request('/auth/logout', { method: 'POST', token }).catch(() => {})
    localStorage.removeItem('pocketpath-token')
    localStorage.removeItem('pocketpath-user')
    setToken(null)
    setUser(null)
  }

  async function saveTransaction(form) {
    setBusy(true)
    setError('')

    try {
      const isEditing = Boolean(modal.transaction)
      const path = isEditing ? `/transactions/${modal.transaction._id}` : '/transactions'
      await request(path, {
        method: isEditing ? 'PATCH' : 'POST',
        token,
        body: JSON.stringify(form),
      })

      setModal(null)
      setNotice(isEditing ? 'Transaction updated.' : 'Transaction added.')
      await refreshData()
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  async function deleteTransaction(transaction) {
    const type = transaction.type.toLowerCase()
    if (!window.confirm(`Delete this ${type} transaction?`)) return

    try {
      await request(`/transactions/${transaction._id}`, { method: 'DELETE', token })
      setNotice('Transaction deleted.')
      await refreshData()
    } catch (issue) {
      setError(issue.message)
    }
  }

  async function saveCategory(category) {
    setBusy(true)
    setError('')

    try {
      await request('/categories', {
        method: 'POST',
        token,
        body: JSON.stringify(category),
      })
      setModal(null)
      await loadDashboardAndCategories(token)
      setNotice('Category created.')
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  async function applyFilters(event) {
    event.preventDefault()
    setLoading(true)

    try {
      await loadTransactions(token, filters)
    } catch (issue) {
      setError(issue.message)
    } finally {
      setLoading(false)
    }
  }

  async function clearFilters() {
    setFilters(emptyFilters)
    setLoading(true)

    try {
      await loadTransactions(token, emptyFilters)
    } catch (issue) {
      setError(issue.message)
    } finally {
      setLoading(false)
    }
  }

  async function showTransactions() {
    setPage('Transactions')
    setLoading(true)
    try {
      await loadTransactions(token)
    } catch (issue) {
      setError(issue.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) return <AuthScreen onAuth={handleAuth} />

  const pageProps = {
    categories,
    onAddTransaction: () => {
      setError('')
      setModal({ type: 'transaction' })
    },
    onEditTransaction: (transaction) => {
      setError('')
      setModal({ type: 'transaction', transaction })
    },
    onDeleteTransaction: deleteTransaction,
  }

  let pageContent
  if (page === 'Transactions') {
    pageContent = (
      <TransactionsPage
        {...pageProps}
        filters={filters}
        transactions={transactions}
        loading={loading}
        onFiltersChange={setFilters}
        onApplyFilters={applyFilters}
        onClearFilters={clearFilters}
      />
    )
  } else if (page === 'Categories') {
    pageContent = (
      <CategoriesPage
        categories={categories}
        onAddCategory={() => {
          setError('')
          setModal({ type: 'category' })
        }}
      />
    )
  } else {
    pageContent = (
      <DashboardPage
        {...pageProps}
        dashboard={dashboard}
        user={user}
        loading={loading}
        onShowTransactions={showTransactions}
      />
    )
  }

  return (
    <AppShell
      page={page}
      user={user}
      transactionCount={transactions.length}
      error={error}
      notice={notice}
      onDismissError={() => setError('')}
      onNavigate={(nextPage) => {
        setPage(nextPage)
        setError('')
      }}
      onLogout={logout}
    >
      {pageContent}
      {modal?.type === 'transaction' && (
        <TransactionForm
          transaction={modal.transaction}
          categories={categories}
          busy={busy}
          error={error}
          onClose={() => setModal(null)}
          onSave={saveTransaction}
        />
      )}
      {modal?.type === 'category' && (
        <CategoryForm
          busy={busy}
          error={error}
          onClose={() => setModal(null)}
          onSave={saveCategory}
        />
      )}
    </AppShell>
  )
}
