import { useMemo } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import { Link as RouterLink } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth.jsx'
import { useDashboard } from '../hooks/useDashboard.js'
import { formatMoney } from '../../../shared/utils/format.js'

const monthLabel = (value) => new Intl.DateTimeFormat('es-CO', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}).format(new Date(`${value}-01T00:00:00Z`))

function createMonthOptions() {
  const now = new Date()
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - index, 1))
    const value = date.toISOString().slice(0, 7)
    return { value, label: monthLabel(value) }
  })
}

function MetricCard({ title, value, caption, icon }) {
  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'action.hover', color: 'text.primary' }}>{icon}</Avatar>
        </Stack>
        <Typography variant="h5" sx={{ fontWeight: 650, letterSpacing: '-0.045em' }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>{caption}</Typography>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { month, setMonth, summary, loading, error } = useDashboard()
  const currency = user?.currency || 'COP'
  const options = useMemo(createMonthOptions, [])
  const maxCategory = Math.max(1, ...summary.byCategory.map((category) => Number(category.total) || 0))
  const budget = Number(user?.baseBudget) || 0
  const budgetUsed = budget ? Math.min((summary.expenses / budget) * 100, 100) : 0
  const selectedMonthLabel = monthLabel(month)

  return (
    <Stack spacing={{ xs: 3, md: 3.5 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>TU ESPACIO FINANCIERO</Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '2rem', sm: '2.45rem' }, letterSpacing: '-0.06em', fontWeight: 650 }}>
            Hola, {user?.name || user?.email?.split('@')[0] || 'bienvenido'}.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>Este es el estado de tus finanzas.</Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 185, alignSelf: { xs: 'flex-start', sm: 'auto' } }}>
          <Select value={month} onChange={(event) => setMonth(event.target.value)} aria-label="Seleccionar mes" sx={{ borderRadius: 2.5, bgcolor: 'background.paper', textTransform: 'capitalize' }}>
            {options.map((option) => <MenuItem key={option.value} value={option.value} sx={{ textTransform: 'capitalize' }}>{option.label}</MenuItem>)}
          </Select>
        </FormControl>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Card sx={{
        overflow: 'hidden',
        position: 'relative',
        border: 'none',
        borderRadius: 4,
        color: '#fff',
        background: 'linear-gradient(125deg, #171719 0%, #080809 58%, #000000 100%)',
        boxShadow: '0 18px 48px rgba(0,0,0,0.16)',
        '&::after': {
          content: '""',
          position: 'absolute',
          width: 360,
          height: 360,
          right: { xs: -230, md: -100 },
          top: -220,
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 0 0 38px rgba(255,255,255,0.025), 0 0 0 78px rgba(255,255,255,0.018)',
          pointerEvents: 'none',
        },
      }}>
        <CardContent sx={{ p: { xs: 2.75, sm: 4, md: 4.5 }, position: 'relative', zIndex: 1, '&:last-child': { pb: { xs: 2.75, sm: 4, md: 4.5 } } }}>
          <Grid container spacing={{ xs: 3, md: 2 }} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#b9e6c9', boxShadow: '0 0 12px rgba(185,230,201,0.65)' }} />
                <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.62)', letterSpacing: '0.14em', fontWeight: 600 }}>BALANCE DISPONIBLE · {selectedMonthLabel}</Typography>
              </Stack>
              <Typography sx={{ mt: 1.25, fontSize: { xs: '2.65rem', sm: '3.6rem', md: '4rem' }, lineHeight: 1.05, letterSpacing: '-0.065em', fontWeight: 600 }}>
                {formatMoney(summary.balance, currency)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1.25, color: 'rgba(255,255,255,0.56)' }}>
                {loading ? 'Actualizando resumen…' : 'Ingresos del mes menos gastos realizados'}
              </Typography>
              <Button component={RouterLink} to="/transactions" endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3, px: 1.75, minHeight: 38, borderRadius: 999, bgcolor: '#fff', color: '#111', '&:hover': { bgcolor: '#e9e9eb' } }}>
                Ver movimientos
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={2.25} sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(18px)' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }}><ArrowUpwardRoundedIcon sx={{ fontSize: 17 }} /></Avatar>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Ingresos</Typography><Typography variant="body2" fontWeight={600}>{formatMoney(summary.income, currency)}</Typography></Box>
                  </Stack>
                </Stack>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }}><ShoppingBagOutlinedIcon sx={{ fontSize: 17 }} /></Avatar>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Gastos</Typography><Typography variant="body2" fontWeight={600}>{formatMoney(summary.expenses, currency)}</Typography></Box>
                  </Stack>
                </Stack>
                {budget > 0 && <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.8 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Presupuesto base utilizado</Typography>
                    <Typography variant="caption" fontWeight={600}>{Math.round((summary.expenses / budget) * 100)}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={budgetUsed} sx={{ height: 5, borderRadius: 8, bgcolor: 'rgba(255,255,255,0.14)', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: '#fff' } }} />
                </Box>}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard title="Ingresos" value={formatMoney(summary.income, currency)} caption={`Durante ${selectedMonthLabel}`} icon={<ArrowUpwardRoundedIcon fontSize="small" />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard title="Gastos" value={formatMoney(summary.expenses, currency)} caption={`Durante ${selectedMonthLabel}`} icon={<ShoppingBagOutlinedIcon fontSize="small" />} /></Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}><MetricCard title="Presupuesto base" value={budget ? formatMoney(budget, currency) : 'Sin configurar'} caption={budget ? `${Math.round((summary.expenses / budget) * 100)}% utilizado este mes` : 'Configúralo desde tu perfil'} icon={<AccountBalanceWalletOutlinedIcon fontSize="small" />} /></Grid>
      </Grid>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 650 }}>Gastos por categoría</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, textTransform: 'capitalize' }}>Distribución de {selectedMonthLabel}</Typography>
            </Box>
            <Avatar sx={{ width: 38, height: 38, bgcolor: 'action.hover', color: 'text.primary' }}><SavingsOutlinedIcon fontSize="small" /></Avatar>
          </Stack>
          {summary.byCategory.length ? <Stack spacing={2.5} sx={{ mt: 3 }}>
            {summary.byCategory.map((category, index) => {
              const share = (Number(category.total) / maxCategory) * 100
              const colors = ['#171719', '#454549', '#77777c', '#a7a7ac', '#d0d0d4']
              return <Box key={category.categoryId}>
                <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ mb: 0.9 }}>
                  <Typography variant="body2" fontWeight={550}>{category.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{formatMoney(category.total, currency)}</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={share} sx={{ height: 7, borderRadius: 8, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: category.color || colors[index % colors.length] } }} />
              </Box>
            })}
          </Stack> : <Typography color="text.secondary" sx={{ py: 5, textAlign: 'center' }}>{loading ? 'Cargando gastos…' : 'Todavía no hay gastos registrados para este mes.'}</Typography>}
        </CardContent>
      </Card>
    </Stack>
  )
}
