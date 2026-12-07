import { useEffect, useMemo } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { formatMoney, useFinance } from '../../../shared/state/FinanceContext.jsx'

const shortcuts = [
  {
    title: 'Tu resumen',
    description: 'Ingresos, gastos y balance mensual en un solo vistazo.',
    path: '/dashboard',
    icon: <InsightsOutlinedIcon />,
    action: 'Abrir resumen',
  },
  {
    title: 'Tus movimientos',
    description: 'Registra y encuentra fácilmente cada movimiento.',
    path: '/transactions',
    icon: <ReceiptLongOutlinedIcon />,
    action: 'Ver movimientos',
  },
  {
    title: 'Categorías y límites',
    description: 'Organiza tus gastos y mantén tus presupuestos a la vista.',
    path: '/categories',
    icon: <CategoryOutlinedIcon />,
    action: 'Organizar',
  },
]

export default function HomePage() {
  const { transactions, profile } = useFinance()
  const location = useLocation()
  const currentMonth = new Date().toISOString().slice(0, 7)
  const monthTransactions = useMemo(
    () => transactions.filter((item) => item.date.startsWith(currentMonth)),
    [transactions, currentMonth],
  )
  const income = monthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = monthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0)
  const balance = income - expenses
  const budget = Number(profile.monthlyBudget) || 0
  const budgetProgress = budget ? Math.min((expenses / budget) * 100, 100) : 0
  const monthName = new Intl.DateTimeFormat('es-CO', { month: 'long', timeZone: 'UTC' })
    .format(new Date(`${currentMonth}-01T00:00:00Z`))

  useEffect(() => {
    if (location.hash) {
      window.requestAnimationFrame(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
      })
    }
  }, [location.hash])

  return (
    <Stack spacing={{ xs: 4, md: 6 }}>
      <Card sx={{
        overflow: 'hidden',
        position: 'relative',
        border: 'none',
        borderRadius: 4,
        color: '#fff',
        background: 'linear-gradient(125deg, #171719 0%, #080809 58%, #000000 100%)',
        boxShadow: '0 22px 60px rgba(0,0,0,0.16)',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: 480,
          height: 480,
          right: { xs: -310, md: 90 },
          top: -310,
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 0 0 42px rgba(255,255,255,0.022), 0 0 0 86px rgba(255,255,255,0.015)',
          pointerEvents: 'none',
        },
      }}>
        <CardContent sx={{ position: 'relative', zIndex: 1, p: { xs: 2.75, sm: 4, md: 5 }, '&:last-child': { pb: { xs: 2.75, sm: 4, md: 5 } } }}>
          <Grid container spacing={{ xs: 4, md: 3 }} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2.5 }}>
                <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: 2 }}><AccountBalanceWalletOutlinedIcon fontSize="small" /></Avatar>
                <Typography variant="body2" fontWeight={600} sx={{ color: 'rgba(255,255,255,0.82)' }}>Finanzas personales</Typography>
              </Stack>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.55)', letterSpacing: '0.16em', fontWeight: 600 }}>TU DINERO, EN PERSPECTIVA</Typography>
              <Typography component="h1" sx={{ mt: 1.25, maxWidth: 600, fontSize: { xs: '2.45rem', sm: '3.35rem', md: '3.8rem' }, lineHeight: 1.04, letterSpacing: '-0.065em', fontWeight: 600 }}>
                Claridad para cada decisión.
              </Typography>
              <Typography sx={{ mt: 2, maxWidth: 470, color: 'rgba(255,255,255,0.6)', fontSize: { xs: 15, sm: 16 }, lineHeight: 1.7 }}>
                Ingresos, gastos y presupuestos en un espacio sencillo. Entiende tus hábitos y mantén el control de tus finanzas.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mt: 3.5, maxWidth: { xs: '100%', sm: 'none' } }}>
                <Button component={RouterLink} to="/dashboard" endIcon={<ArrowForwardRoundedIcon />} sx={{ minHeight: 44, px: 2.25, borderRadius: 999, bgcolor: '#fff', color: '#111', justifyContent: 'center', '&:hover': { bgcolor: '#e9e9eb' } }}>Ver mi resumen</Button>
                <Button component={RouterLink} to="/transactions" variant="outlined" sx={{ minHeight: 44, px: 2.25, borderRadius: 999, color: '#fff', borderColor: 'rgba(255,255,255,0.25)', '&:hover': { borderColor: 'rgba(255,255,255,0.55)', bgcolor: 'rgba(255,255,255,0.06)' } }}>Explorar movimientos</Button>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <Card sx={{
                maxWidth: { xs: '100%', md: 380 },
                ml: { md: 'auto' },
                borderRadius: 3.5,
                bgcolor: 'rgba(255,255,255,0.075)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.13)',
                backdropFilter: 'blur(22px)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.2)',
              }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>BALANCE DE {monthName.toUpperCase()}</Typography><Typography sx={{ mt: 0.6, fontSize: { xs: '1.9rem', sm: '2.15rem' }, letterSpacing: '-0.05em', fontWeight: 600 }}>{formatMoney(balance, profile.currency)}</Typography></Box>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(255,255,255,0.11)', color: '#fff' }}><InsightsOutlinedIcon fontSize="small" /></Avatar>
                  </Stack>
                  <Stack direction="row" spacing={2.5} sx={{ mt: 2.5 }}>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.48)' }}>Ingresos</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.4 }}>{formatMoney(income, profile.currency)}</Typography></Box>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.48)' }}>Gastos</Typography><Typography variant="body2" fontWeight={600} sx={{ mt: 0.4 }}>{formatMoney(expenses, profile.currency)}</Typography></Box>
                  </Stack>
                  <Box sx={{ mt: 3 }}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.9 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Presupuesto mensual</Typography>
                      <Typography variant="caption" fontWeight={600}>{budget ? `${Math.round((expenses / budget) * 100)}%` : 'Configura tu límite'}</Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={budgetProgress} sx={{ height: 5, borderRadius: 8, bgcolor: 'rgba(255,255,255,0.14)', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: '#fff' } }} />
                  </Box>
                  <Stack direction="row" alignItems="flex-end" spacing={0.75} sx={{ height: 76, mt: 2.5, px: 0.25 }} aria-label="Ilustración de actividad financiera">
                    {[32, 48, 39, 62, 45, 74, 54, 88, 65, 100, 77, 90, 60, 81, 49, 68, 42, 58].map((height, index) => <Box key={index} sx={{ flex: 1, height: `${height}%`, borderRadius: '4px 4px 1px 1px', bgcolor: index > 13 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.82)' }} />)}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box id="features" sx={{ scrollMarginTop: 96 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-end' }} spacing={1.5} sx={{ mb: 2 }}>
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>HECHO PARA DARTE CONTROL</Typography>
            <Typography variant="h5" sx={{ mt: 0.4, fontWeight: 650, letterSpacing: '-0.04em' }}>Todo lo importante, a mano.</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">Tu información financiera, organizada en un solo lugar.</Typography>
        </Stack>
        <Grid container spacing={2}>
          {shortcuts.map((item, index) => (
            <Grid key={item.path} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card component={RouterLink} to={item.path} sx={{
                display: 'block',
                height: '100%',
                color: 'inherit',
                textDecoration: 'none',
                borderRadius: 3,
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 30px rgba(0,0,0,0.07)', borderColor: 'text.disabled' },
              }}>
                <CardContent sx={{ p: 2.75, minHeight: 205, display: 'flex', flexDirection: 'column' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Avatar sx={{ width: 42, height: 42, bgcolor: index === 0 ? 'text.primary' : 'action.hover', color: index === 0 ? 'background.paper' : 'text.primary' }}>{item.icon}</Avatar>
                    <ArrowForwardRoundedIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                  </Stack>
                  <Typography variant="h6" sx={{ mt: 2.25, fontWeight: 650 }}>{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, flexGrow: 1 }}>{item.description}</Typography>
                  <Typography variant="caption" sx={{ mt: 2, color: 'text.primary', fontWeight: 600 }}>{item.action}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box id="how-it-works" sx={{ scrollMarginTop: 96 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>SIMPLE, DE PRINCIPIO A FIN</Typography>
          <Typography variant="h5" sx={{ mt: 0.4, fontWeight: 650, letterSpacing: '-0.04em' }}>Así funciona tu espacio financiero.</Typography>
        </Box>
        <Grid container spacing={2}>
          {[
            ['01', 'Registra', 'Añade tus ingresos y gastos con una descripción, fecha y categoría.'],
            ['02', 'Organiza', 'Agrupa tus movimientos y define límites para tus gastos mensuales.'],
            ['03', 'Comprende', 'Consulta tu balance y descubre en qué categorías gastas más.'],
          ].map(([number, title, description]) => <Grid key={number} size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%', borderRadius: 3 }}><CardContent sx={{ p: 2.75 }}>
              <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em', fontWeight: 650 }}>{number} / PASO</Typography>
              <Typography variant="h6" sx={{ mt: 1.5, fontWeight: 650 }}>{title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{description}</Typography>
            </CardContent></Card>
          </Grid>)}
        </Grid>
      </Box>

      <Card id="budgets" sx={{ borderRadius: 3, bgcolor: 'background.paper', scrollMarginTop: 96 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
          <Box><Typography variant="h6" sx={{ fontWeight: 650 }}>Un paso a la vez.</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Revisa tus categorías y mantén tus gastos dentro de tus límites.</Typography></Box>
          <Button component={RouterLink} to="/categories" color="inherit" variant="outlined" endIcon={<ArrowForwardRoundedIcon />} sx={{ borderRadius: 999, flexShrink: 0 }}>Ver presupuestos</Button>
        </CardContent>
      </Card>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>Los importes se calculan con tus movimientos registrados en el servidor.</Typography>
    </Stack>
  )
}
