import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './shared/components/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
import TransactionsPage from './features/transactions/pages/TransactionsPage.jsx'
import CategoriesPage from './features/categories/pages/CategoriesPage.jsx'
import AuthPage from './features/auth/pages/AuthPage.jsx'
import ProfilePage from './features/profile/pages/ProfilePage.jsx'
import ProtectedRoute from './shared/components/ProtectedRoute.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
