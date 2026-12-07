import { Paper, Typography, Stack, Button } from '@mui/material'

export default function TransactionsPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" gutterBottom>Transacciones</Typography>
        <Typography color="text.secondary">Módulo CRUD de ingresos y gastos. Base inicial para el hito frontend.</Typography>
      </div>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Listado de transacciones</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>Aquí se integrarán tabla, filtros, búsqueda y formulario CRUD.</Typography>
        <Button variant="contained" disabled>Nueva transacción (próximo hito)</Button>
      </Paper>
    </Stack>
  )
}
