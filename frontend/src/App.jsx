import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './shared/components/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
<<<<<<< Updated upstream
import HomePage from './features/home/pages/HomePage.jsx'
import TransactionsPage from './features/transactions/pages/TransactionsPage.jsx'
import CategoriesPage from './features/categories/pages/CategoriesPage.jsx'
import AuthPage from './features/auth/pages/AuthPage.jsx'
import { FinanceProvider } from './shared/state/FinanceContext.jsx'
import { useLocation } from 'react-router-dom'
import { useFinance } from './shared/state/FinanceContext.jsx'

function ProtectedRoute({ children }) {
  const { user } = useFinance()
  const location = useLocation()

  return user ? children : <Navigate to="/auth" replace state={{ from: location }} />
}
=======
import TransactionsPage from './features/transactions/pages/TransactionsPage.jsx'
import CategoriesPage from './features/categories/pages/CategoriesPage.jsx'
import AuthPage from './features/auth/pages/AuthPage.jsx'
>>>>>>> Stashed changes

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
