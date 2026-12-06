import { Paper, Typography, Box } from '@mui/material'

export default function BalanceChart({ totalIncome = 0, totalExpense = 0 }) {
  const maxValue = Math.max(totalIncome, totalExpense) || 1
  const incomePercent = (totalIncome / maxValue) * 100
  const expensePercent = (totalExpense / maxValue) * 100

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Balance del Mes</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Comparación: Ingresos vs Gastos</Typography>

      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" fontWeight={500}>Ingresos</Typography>
          <Typography variant="body2" color="success.main" fontWeight={600}>
            ${totalIncome.toFixed(2)}
          </Typography>
        </Box>
        <Box sx={{ height: 32, bgcolor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <Box
            sx={{
              height: '100%',
              width: `${incomePercent}%`,
              bgcolor: 'success.main',
              borderRadius: 2,
              transition: 'width 0.6s ease'
            }}
          />
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" fontWeight={500}>Gastos</Typography>
          <Typography variant="body2" color="error.main" fontWeight={600}>
            ${totalExpense.toFixed(2)}
          </Typography>
        </Box>
        <Box sx={{ height: 32, bgcolor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <Box
            sx={{
              height: '100%',
              width: `${expensePercent}%`,
              bgcolor: 'error.main',
              borderRadius: 2,
              transition: 'width 0.6s ease'
            }}
          />
        </Box>
      </Box>

      <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary">
          {totalIncome === 0 && totalExpense === 0
            ? 'No hay datos para mostrar aún.'
            : totalIncome >= totalExpense
              ? 'Bien. Estás gastando menos de lo que ganas.'
              : 'Cuidado: estás gastando más de lo que recibes.'
          }
        </Typography>
      </Box>
    </Paper>
  )
}
