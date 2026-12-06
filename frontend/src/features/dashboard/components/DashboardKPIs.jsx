import { Grid } from '@mui/material'
import StatCard from '../../../shared/components/StatCard.jsx'

export default function DashboardKPIs({ kpis }) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          title="Ingresos del mes"
          value={`$${kpis.totalIncome.toFixed(2)}`}
          caption="Total entradas"
          color="success.main"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          title="Gastos del mes"
          value={`$${kpis.totalExpense.toFixed(2)}`}
          caption="Total salidas"
          color="error.main"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          title="Balance"
          value={`$${kpis.balance.toFixed(2)}`}
          caption="Ingresos − Gastos"
          color={kpis.balance >= 0 ? 'primary.main' : 'error.main'}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard
          title="Tasa de ahorro"
          value={`${kpis.savingsRate.toFixed(1)}%`}
          caption="del mes"
          color="secondary.main"
        />
      </Grid>
    </Grid>
  )
}
