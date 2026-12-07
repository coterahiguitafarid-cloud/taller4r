import { Navigate, Outlet } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import { useAuth } from '../../features/auth/hooks/useAuth.jsx'

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
  }
  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace />
}
