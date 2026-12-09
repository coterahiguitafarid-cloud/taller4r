import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CircularProgress, Stack } from '@mui/material'
import AppLayout from './shared/components/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
import HomePage from './features/home/pages/HomePage.jsx'
import TransactionsPage from './features/transactions/pages/TransactionsPage.jsx'
import CategoriesPage from './features/categories/pages/CategoriesPage.jsx'
import AuthPage from './features/auth/pages/AuthPage.jsx'
import { FinanceProvider, useFinance } from './shared/state/FinanceContext.jsx'

function ProtectedRoute({ children }) {
  const { user, initializing } = useFinance()
  const location = useLocation()

  if (initializing) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: '40vh' }}>
        <CircularProgress size={28} />
      </Stack>
    )
  }

  return user ? children : <Navigate to="/auth" replace state={{ from: location }} />
}

export default function App() {
  return (
    <BrowserRouter>
      <FinanceProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/transactions" element={<ProtectedRoute><TransactionsPage /></ProtectedRoute>} />
            <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </FinanceProvider>
    </BrowserRouter>
  )
}
