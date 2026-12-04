import { useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
import { formatMoney, useFinance } from '../../../shared/state/FinanceContext.jsx'

const monthLabel = (value) => new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${value}-01T00:00:00Z`))

function MetricCard({ title, value, caption, icon }) {
  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'action.hover', color: 'text.primary' }}>{icon}</Avatar>
        </Stack>
        <Typography variant="h5" sx={{ fontSize: { xs: '1.45rem', sm: '1.65rem' }, fontWeight: 650, letterSpacing: '-0.045em' }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>{caption}</Typography>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { transactions, categories, profile } = useFinance()
  const [month, setMonth] = useState('2026-12')
  const monthTransactions = useMemo(
    () => transactions.filter((item) => item.date.startsWith(month)),
    [transactions, month],
  )
  const income = monthTransactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = monthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const balance = income - expenses
  const budget = Number(profile.monthlyBudget) || 0
  const budgetUsed = budget ? Math.min((expenses / budget) * 100, 100) : 0

  const groupedExpenses = categories
    .filter((category) => category.type === 'expense')
    .map((category) => ({
      ...category,
      amount: monthTransactions
        .filter((item) => item.type === 'expense' && item.categoryId === category.id)
        .reduce((sum, item) => sum + Number(item.amount), 0),
    }))
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const monthOptions = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 11 - index, 1))
    return { value: date.toISOString().slice(0, 7), label: monthLabel(date.toISOString().slice(0, 7)) }
  })
  const currentMonthLabel = monthLabel(month)

  return (
    <Stack spacing={{ xs: 3, md: 3.5 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>TU ESPACIO FINANCIERO</Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '2rem', sm: '2.45rem' }, letterSpacing: '-0.06em', fontWeight: 650 }}>
            Hola, {profile.name || 'bienvenido'}.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>Este es el estado de tus finanzas.</Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 185, alignSelf: { xs: 'flex-start', sm: 'auto' } }}>
          <Select value={month} onChange={(event) => setMonth(event.target.value)} aria-label="Seleccionar mes" sx={{ borderRadius: 2.5, bgcolor: 'background.paper', textTransform: 'capitalize' }}>
            {monthOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={{ textTransform: 'capitalize' }}>{option.label}</MenuItem>)}
          </Select>
        </FormControl>
      </Stack>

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
                <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.62)', letterSpacing: '0.14em', fontWeight: 600 }}>BALANCE DISPONIBLE · {currentMonthLabel}</Typography>
              </Stack>
              <Typography sx={{ mt: 1.25, fontSize: { xs: '2.65rem', sm: '3.6rem', md: '4rem' }, lineHeight: 1.05, letterSpacing: '-0.065em', fontWeight: 600 }}>
                {formatMoney(balance, profile.currency)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1.25, color: 'rgba(255,255,255,0.56)' }}>Ingresos del mes menos gastos realizados</Typography>
              <Button
                component={RouterLink}
                to="/transactions"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{ mt: 3, px: 1.75, minHeight: 38, borderRadius: 999, bgcolor: '#fff', color: '#111', '&:hover': { bgcolor: '#e9e9eb' } }}
              >
                Ver movimientos
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={2.25} sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(18px)' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }}><ArrowUpwardRoundedIcon sx={{ fontSize: 17 }} /></Avatar>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Ingresos</Typography><Typography variant="body2" fontWeight={600}>{formatMoney(income, profile.currency)}</Typography></Box>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.48)' }}>{monthTransactions.filter((item) => item.type === 'income').length} mov.</Typography>
                </Stack>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }}><ShoppingBagOutlinedIcon sx={{ fontSize: 17 }} /></Avatar>
                    <Box><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Gastos</Typography><Typography variant="body2" fontWeight={600}>{formatMoney(expenses, profile.currency)}</Typography></Box>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.48)' }}>{monthTransactions.filter((item) => item.type === 'expense').length} mov.</Typography>
                </Stack>
                <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.8 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>Presupuesto utilizado</Typography>
                    <Typography variant="caption" fontWeight={600}>{budget ? `${Math.round((expenses / budget) * 100)}%` : '—'}</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={budgetUsed} sx={{ height: 5, borderRadius: 8, bgcolor: 'rgba(255,255,255,0.14)', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: '#fff' } }} />
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard title="Ingresos" value={formatMoney(income, profile.currency)} caption={`Durante ${currentMonthLabel}`} icon={<ArrowUpwardRoundedIcon fontSize="small" />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><MetricCard title="Gastos" value={formatMoney(expenses, profile.currency)} caption={budget ? `${formatMoney(Math.max(budget - expenses, 0), profile.currency)} de presupuesto restante` : `Durante ${currentMonthLabel}`} icon={<ShoppingBagOutlinedIcon fontSize="small" />} /></Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}><MetricCard title="Presupuesto mensual" value={formatMoney(budget, profile.currency)} caption={budget ? `${Math.round((expenses / budget) * 100)}% utilizado este mes` : 'Configúralo desde tu perfil'} icon={<AccountBalanceWalletOutlinedIcon fontSize="small" />} /></Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%', borderRadius: 3 }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Box><Typography variant="h6" sx={{ fontWeight: 650 }}>Gastos por categoría</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Distribución de {currentMonthLabel}</Typography></Box>
                <Avatar sx={{ width: 38, height: 38, bgcolor: 'action.hover', color: 'text.primary' }}><SavingsOutlinedIcon fontSize="small" /></Avatar>
              </Stack>
              {groupedExpenses.length ? <Stack spacing={2.5} sx={{ mt: 3 }}>
                {groupedExpenses.map((category, index) => {
                  const share = expenses ? (category.amount / expenses) * 100 : 0
                  return <Box key={category.id}>
                    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ mb: 0.9 }}>
                      <Stack direction="row" alignItems="center" spacing={1.25}>
                        <Typography variant="caption" color="text.secondary" sx={{ width: 18, fontVariantNumeric: 'tabular-nums' }}>{String(index + 1).padStart(2, '0')}</Typography>
                        <Typography variant="body2" fontWeight={550}>{category.name}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{formatMoney(category.amount, profile.currency)} <Box component="span" sx={{ color: 'text.disabled' }}>· {Math.round(share)}%</Box></Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={share} sx={{ height: 7, borderRadius: 8, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: ['#111111', '#454549', '#77777c', '#a7a7ac', '#d0d0d4'][index % 5] } }} />
                  </Box>
                })}
              </Stack> : <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>Todavía no hay gastos registrados para este mes.</Typography>}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%', borderRadius: 3 }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Box><Typography variant="h6" sx={{ fontWeight: 650 }}>Actividad reciente</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Tus últimos movimientos</Typography></Box>
                <Chip label={monthTransactions.length} size="small" variant="outlined" sx={{ borderColor: 'divider', color: 'text.secondary' }} />
              </Stack>
              {monthTransactions.length ? <Stack divider={<Divider flexItem />}>
                {monthTransactions.slice(0, 5).map((transaction) => {
                  const category = categories.find((item) => item.id === transaction.categoryId)
                  return <Stack key={transaction.id} direction="row" alignItems="center" spacing={1.5} sx={{ py: 1.65 }}>
                    <Avatar sx={{ width: 38, height: 38, bgcolor: 'action.hover', color: 'text.primary', fontSize: 13, fontWeight: 600 }}>{(category?.name ?? '—').slice(0, 1)}</Avatar>
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}><Typography variant="body2" fontWeight={550} noWrap>{transaction.description}</Typography><Typography variant="caption" color="text.secondary">{category?.name ?? 'Sin categoría'} · {transaction.date}</Typography></Box>
                    <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>{transaction.type === 'income' ? '+' : '−'}{formatMoney(transaction.amount, profile.currency)}</Typography>
                  </Stack>
                })}
              </Stack> : <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>Sin movimientos para este mes.</Typography>}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  )
}
