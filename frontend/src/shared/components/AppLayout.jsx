import { useEffect, useRef, useState } from 'react'
import { AppBar, BottomNavigation, BottomNavigationAction, Box, Button, Container, Divider, Fade, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Toolbar, Typography } from '@mui/material'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined'
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined'
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import LoginRoundedIcon from '@mui/icons-material/LoginRounded'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useColorMode } from '../theme/ColorModeContext.jsx'
import { useFinance } from '../state/FinanceContext.jsx'
import SessionTransition from './SessionTransition.jsx'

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
  const { user, signOut } = useFinance()
  const location = useLocation()
  const navigate = useNavigate()
  const navItems = user ? privateNavItems : publicNavItems
  const activeNav = location.pathname === '/' ? (location.hash ? `/${location.hash}` : '/') : ''
  const [menuAnchor, setMenuAnchor] = useState(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const signOutTimer = useRef(null)
  const menuOpen = Boolean(menuAnchor)

  useEffect(() => () => window.clearTimeout(signOutTimer.current), [])

  const closeMenu = () => setMenuAnchor(null)
  const goTo = (path, options) => {
    closeMenu()
    navigate(path, options)
  }

  const handleSignOut = () => {
    closeMenu()
    setIsSigningOut(true)
    signOutTimer.current = window.setTimeout(() => {
      signOut()
      navigate('/')
      setIsSigningOut(false)
    }, 1350)
  }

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
          <Box
            component={RouterLink}
            to="/"
            aria-label="Moneta, volver al inicio"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.1,
              flexGrow: 1,
              minWidth: 0,
              color: 'inherit',
              textDecoration: 'none',
              borderRadius: 2,
              '&:focus-visible': { outline: '2px solid', outlineColor: 'text.secondary', outlineOffset: 3 },
            }}
          >
            <Box sx={{ width: 34, height: 34, flexShrink: 0, borderRadius: 2.25, bgcolor: 'text.primary', color: 'background.paper', display: 'grid', placeItems: 'center' }}>
              <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 19 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body1" sx={{ fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.045em' }}>Moneta</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 10, lineHeight: 1.25, letterSpacing: '0.025em' }}>Finanzas personales</Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={0.5} sx={{ mr: 1, display: { xs: 'none', md: 'flex' } }}>
            {navItems.map((item) => <Button key={item.value} component={RouterLink} to={item.value} color="inherit" sx={{ py: 0.5, px: 1.25, fontSize: 13, borderRadius: 999, bgcolor: activeNav === item.value ? 'action.hover' : 'transparent', color: activeNav === item.value ? 'text.primary' : 'text.secondary', fontWeight: activeNav === item.value ? 650 : 450 }}>{item.label}</Button>)}
          </Stack>
          <Button component={RouterLink} to="/auth" startIcon={<LoginRoundedIcon />} variant="contained" color="inherit" sx={{ minHeight: 36, px: { xs: 1.25, sm: 1.75 }, borderRadius: 999, fontSize: 12.5, whiteSpace: 'nowrap' }}>
            {user ? 'Mi cuenta' : 'Iniciar sesión'}
          </Button>
          <IconButton
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            color="inherit"
            aria-label="Abrir menú de opciones"
            aria-haspopup="menu"
            aria-expanded={menuOpen ? 'true' : undefined}
            aria-controls={menuOpen ? 'header-options-menu' : undefined}
          >
            <MoreVertRoundedIcon />
          </IconButton>
          <Menu
            id="header-options-menu"
            anchorEl={menuAnchor}
            open={menuOpen}
            onClose={closeMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: 3, border: 1, borderColor: 'divider', boxShadow: '0 16px 48px rgba(0,0,0,0.14)' } } }}
          >
            <MenuItem onClick={() => { toggleColorMode(); closeMenu() }}>
              <ListItemIcon>{mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
              <ListItemText>{mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}</ListItemText>
            </MenuItem>
            {user ? <>
              <Divider />
              <MenuItem onClick={() => goTo('/auth')}>
                <ListItemIcon><PersonOutlineRoundedIcon fontSize="small" /></ListItemIcon>
                <ListItemText>Perfil y preferencias</ListItemText>
              </MenuItem>
              <MenuItem onClick={handleSignOut}>
                <ListItemIcon><LogoutRoundedIcon fontSize="small" /></ListItemIcon>
                <ListItemText>Cerrar sesión</ListItemText>
              </MenuItem>
            </> : <>
              <Divider />
              <MenuItem onClick={() => goTo('/auth', { state: { register: true } })}>
                <ListItemIcon><PersonOutlineRoundedIcon fontSize="small" /></ListItemIcon>
                <ListItemText>Crear cuenta</ListItemText>
              </MenuItem>
              <MenuItem onClick={() => goTo('/#how-it-works')}>
                <ListItemIcon><RouteOutlinedIcon fontSize="small" /></ListItemIcon>
                <ListItemText>Cómo funciona Moneta</ListItemText>
              </MenuItem>
            </>}
          </Menu>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
        <Fade key={location.pathname} in appear timeout={{ enter: 260, exit: 120 }}>
          <Box sx={{ width: '100%' }}>{children}</Box>
        </Fade>
      </Container>
      <BottomNavigation
        showLabels
        value={navItems.some((item) => item.value === activeNav) ? activeNav : '/'}
        onChange={(_, value) => navigate(value)}
        sx={{ display: { xs: 'flex', md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: (theme) => theme.zIndex.appBar, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        {navItems.map((item) => <BottomNavigationAction key={item.value} label={item.label} value={item.value} icon={item.icon} sx={{ minWidth: 0, px: 0, '& .MuiBottomNavigationAction-label': { fontSize: 10, '&.Mui-selected': { fontSize: 10 } } }} />)}
      </BottomNavigation>
      <SessionTransition open={isSigningOut} title="Cerrando sesión" caption="Cerrando tu espacio financiero…" />
    </Box>
  )
}
