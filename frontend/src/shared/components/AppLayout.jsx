import { AppBar, Box, Container, IconButton, Toolbar, Typography, Button, Stack } from '@mui/material'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import { Link as RouterLink } from 'react-router-dom'
import { useColorMode } from '../theme/ColorModeContext.jsx'

export default function AppLayout({ children }) {
  const { mode, toggleColorMode } = useColorMode()

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(8px)', borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar>
          <AccountBalanceWalletIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Finanzas Personales
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mr: 1, display: { xs: 'none', sm: 'flex' } }}>
            <Button component={RouterLink} to="/" color="inherit">Dashboard</Button>
            <Button component={RouterLink} to="/transactions" color="inherit">Transacciones</Button>
            <Button component={RouterLink} to="/categories" color="inherit">Categorías</Button>
          </Stack>
          <IconButton onClick={toggleColorMode} color="inherit" aria-label="toggle theme">
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
        {children}
      </Container>
    </Box>
  )
}
