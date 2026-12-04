import { AppBar, BottomNavigation, BottomNavigationAction, Box, Button, Container, IconButton, Stack, Toolbar, Typography } from '@mui/material'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined'
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined'
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import LoginRoundedIcon from '@mui/icons-material/LoginRounded'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useColorMode } from '../theme/ColorModeContext.jsx'
import { useFinance } from '../state/FinanceContext.jsx'

const publicNavItems = [
  { label: 'Inicio', value: '/', icon: <HomeOutlinedIcon /> },
  { label: 'Funciones', value: '/#features', icon: <AppsOutlinedIcon /> },
  { label: 'Cómo funciona', value: '/#how-it-works', icon: <RouteOutlinedIcon /> },
  { label: 'Presupuestos', value: '/#budgets', icon: <SavingsOutlinedIcon /> },
]

const privateNavItems = [
  { label: 'Inicio', value: '/', icon: <HomeOutlinedIcon /> },
  { label: 'Resumen', value: '/dashboard', icon: <DashboardOutlinedIcon /> },
  { label: 'Movimientos', value: '/transactions', icon: <ReceiptLongOutlinedIcon /> },
  { label: 'Categorías', value: '/categories', icon: <CategoryOutlinedIcon /> },
]

export default function AppLayout({ children }) {
  const { mode, toggleColorMode } = useColorMode()
  const { user } = useFinance()
  const location = useLocation()
  const navigate = useNavigate()
  const navItems = user ? privateNavItems : publicNavItems
  const activeNav = location.pathname === '/' ? (location.hash ? `/${location.hash}` : '/') : ''

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: { xs: 8, md: 0 } }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: { xs: 8, sm: 12 },
          width: 'calc(100% - 40px)',
          maxWidth: 980,
          mx: 'auto',
          overflow: 'hidden',
          border: 1,
          borderColor: mode === 'light' ? 'rgba(20, 20, 20, 0.08)' : 'rgba(255, 255, 255, 0.12)',
          borderRadius: 999,
          bgcolor: mode === 'light' ? 'rgba(255, 255, 255, 0.72)' : 'rgba(24, 24, 24, 0.72)',
          color: 'text.primary',
          backdropFilter: 'blur(22px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          boxShadow: mode === 'light' ? '0 8px 28px rgba(0, 0, 0, 0.06)' : '0 8px 28px rgba(0, 0, 0, 0.24)',
        }}
      >
        <Toolbar sx={{ minHeight: '48px !important', px: { xs: 1.5, sm: 2 } }}>
          <AccountBalanceWalletOutlinedIcon sx={{ mr: 1, color: 'text.primary', fontSize: 20 }} />
          <Typography variant="body1" sx={{ flexGrow: 1, fontWeight: 650, letterSpacing: '-0.035em' }}>Finanzas</Typography>
          <Stack direction="row" spacing={0.5} sx={{ mr: 1, display: { xs: 'none', md: 'flex' } }}>
            {navItems.map((item) => <Button key={item.value} component={RouterLink} to={item.value} color="inherit" sx={{ py: 0.5, px: 1.25, fontSize: 13, borderRadius: 999, bgcolor: activeNav === item.value ? 'action.hover' : 'transparent', color: activeNav === item.value ? 'text.primary' : 'text.secondary', fontWeight: activeNav === item.value ? 650 : 450 }}>{item.label}</Button>)}
          </Stack>
          <Button component={RouterLink} to="/auth" startIcon={<LoginRoundedIcon />} variant="contained" color="inherit" sx={{ minHeight: 36, px: { xs: 1.25, sm: 1.75 }, borderRadius: 999, fontSize: 12.5, whiteSpace: 'nowrap' }}>
            {user ? 'Mi cuenta' : 'Iniciar sesión'}
          </Button>
          <IconButton onClick={toggleColorMode} color="inherit" aria-label="Cambiar tema">
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>{children}</Container>
      <BottomNavigation
        showLabels
        value={navItems.some((item) => item.value === activeNav) ? activeNav : '/'}
        onChange={(_, value) => navigate(value)}
        sx={{ display: { xs: 'flex', md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: (theme) => theme.zIndex.appBar, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        {navItems.map((item) => <BottomNavigationAction key={item.value} label={item.label} value={item.value} icon={item.icon} sx={{ minWidth: 0, px: 0, '& .MuiBottomNavigationAction-label': { fontSize: 10, '&.Mui-selected': { fontSize: 10 } } }} />)}
      </BottomNavigation>
    </Box>
  )
}
