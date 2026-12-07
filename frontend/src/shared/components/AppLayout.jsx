import { AppBar, Box, Container, IconButton, Toolbar, Typography, Button, Stack, Tooltip } from '@mui/material'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import LogoutIcon from '@mui/icons-material/Logout'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useColorMode } from '../theme/ColorModeContext.jsx'
import { useAuth } from '../../features/auth/hooks/useAuth.jsx'

export default function AppLayout({ children }) {
  const { mode, toggleColorMode } = useColorMode()
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/auth')
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(8px)', borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 1 }}>
          <AccountBalanceWalletIcon color="primary" sx={{ mr: 0.5 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Finanzas Personales
          </Typography>
          {isAuthenticated && (
            <Stack direction="row" spacing={0.5} sx={{ mr: 1, display: { xs: 'none', md: 'flex' } }}>
              <Button component={RouterLink} to="/" color="inherit">Dashboard</Button>
              <Button component={RouterLink} to="/transactions" color="inherit">Transacciones</Button>
              <Button component={RouterLink} to="/categories" color="inherit">Categorías</Button>
              <Button component={RouterLink} to="/profile" color="inherit">Perfil</Button>
            </Stack>
          )}
          <IconButton onClick={toggleColorMode} color="inherit" aria-label="toggle theme">
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
          {isAuthenticated ? (
            <Tooltip title={user?.email || 'Salir'}>
              <IconButton onClick={handleLogout} color="inherit" aria-label="logout">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Button component={RouterLink} to="/auth" color="primary" variant="outlined" size="small">Ingresar</Button>
          )}
        </Toolbar>
        {isAuthenticated && (
          <Stack direction="row" spacing={0.5} sx={{ px: 2, pb: 1, display: { xs: 'flex', md: 'none' }, overflowX: 'auto' }}>
            <Button component={RouterLink} to="/" color="inherit" size="small">Dashboard</Button>
            <Button component={RouterLink} to="/transactions" color="inherit" size="small">Transacciones</Button>
            <Button component={RouterLink} to="/categories" color="inherit" size="small">Categorías</Button>
            <Button component={RouterLink} to="/profile" color="inherit" size="small">Perfil</Button>
          </Stack>
        )}
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
        {children}
      </Container>
    </Box>
  )
}
