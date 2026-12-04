import { Grid, Typography, Paper, Stack } from '@mui/material'
import StatCard from '../../../shared/components/StatCard.jsx'

export default function DashboardPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" gutterBottom>Dashboard</Typography>
        <Typography color="text.secondary">Resumen general de tus finanzas. (Base inicial - datos se conectarán en el hito 3)</Typography>
      </div>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><StatCard title="Ingresos del mes" value="$0.00" caption="Pendiente de conexión API" color="success.main" /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><StatCard title="Gastos del mes" value="$0.00" caption="Pendiente de conexión API" color="error.main" /></Grid>
        <Grid size={{ xs: 12, sm: 12, md: 4 }}><StatCard title="Balance" value="$0.00" caption="Ingresos - Gastos" /></Grid>
      </Grid>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Gráficos por categoría</Typography>
        <Typography color="text.secondary">El dashboard analítico y comparativos se implementarán en el siguiente hito.</Typography>
      </Paper>
    </Stack>
  )
}
