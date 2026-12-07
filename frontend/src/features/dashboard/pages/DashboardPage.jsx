import { useMemo } from 'react'
import { Alert, Box, Card, CardContent, Grid, LinearProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import StatCard from '../../../shared/components/StatCard.jsx'
import { useAuth } from '../../auth/hooks/useAuth.jsx'
import { useDashboard } from '../hooks/useDashboard.js'
import { formatMoney, monthValue } from '../../../shared/utils/format.js'

function monthOptions() {
  const opts = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = monthValue(d)
    const label = d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
    opts.push({ value, label })
  }
  return opts
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { month, setMonth, summary, loading, error } = useDashboard()
  const currency = user?.currency || 'USD'
  const options = useMemo(() => monthOptions(), [])
  const max = Math.max(1, ...summary.byCategory.map((c) => c.total))

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
        <div>
          <Typography variant="h4" gutterBottom>Dashboard</Typography>
          <Typography color="text.secondary">Resumen de tus finanzas por mes.</Typography>
        </div>
        <TextField select label="Mes" value={month} onChange={(e) => setMonth(e.target.value)} size="small" sx={{ minWidth: 220 }}>
          {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
        </TextField>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard title="Ingresos del mes" value={formatMoney(summary.income, currency)} caption={loading ? 'Cargando...' : 'Total de ingresos'} color="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard title="Gastos del mes" value={formatMoney(summary.expenses, currency)} caption={loading ? 'Cargando...' : 'Total de gastos'} color="error.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <StatCard title="Balance" value={formatMoney(summary.balance, currency)} caption="Ingresos - Gastos" color={summary.balance >= 0 ? 'primary.main' : 'error.main'} />
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" gutterBottom>Gastos por categoría</Typography>
        {!loading && summary.byCategory.length === 0 && (
          <Typography color="text.secondary">No hay gastos registrados para este mes.</Typography>
        )}
        <Stack spacing={2} sx={{ mt: 1 }}>
          {summary.byCategory.map((cat) => (
            <Box key={cat.categoryId}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Typography variant="body2" fontWeight={600}>{cat.name}</Typography>
                <Typography variant="body2" color="text.secondary">{formatMoney(cat.total, currency)}</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={(cat.total / max) * 100} sx={{ height: 10, borderRadius: 5 }} />
            </Box>
          ))}
        </Stack>
      </Paper>

      {user?.baseBudget != null && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Presupuesto base</Typography>
            <Typography color="text.secondary">
              Tu presupuesto base configurado es {formatMoney(user.baseBudget, currency)}.
              {summary.expenses > Number(user.baseBudget) && (
                <Typography component="span" color="error.main" sx={{ ml: 1, fontWeight: 600 }}>
                  Has superado tu presupuesto base este mes.
                </Typography>
              )}
            </Typography>
          </CardContent>
        </Card>
      )}
    </Stack>
  )
}
