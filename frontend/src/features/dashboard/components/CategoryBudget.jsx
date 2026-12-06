import { Box, Paper, Typography, Stack } from '@mui/material'

function BudgetItem({ name, spent = 0, limit = 0, color = 'primary.main' }) {
  const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const remaining = limit - spent
  const isOverBudget = spent > limit

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body1" fontWeight={500}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">
          ${spent.toFixed(2)} / ${limit.toFixed(2)}
        </Typography>
      </Box>
      <Box sx={{ height: 8, bgcolor: 'divider', borderRadius: 4, overflow: 'hidden', mb: 0.5 }}>
        <Box
          sx={{
            height: '100%',
            width: `${percentage}%`,
            bgcolor: isOverBudget ? 'error.main' : percentage >= 80 ? 'warning.main' : color,
            transition: 'width 0.4s ease'
          }}
        />
      </Box>
      <Typography
        variant="caption"
        color={isOverBudget ? 'error.main' : 'text.secondary'}
      >
        {isOverBudget
          ? `Excedido por $${Math.abs(remaining).toFixed(2)}`
          : `Disponible: $${remaining.toFixed(2)} (${percentage.toFixed(0)}%)`
        }
      </Typography>
    </Box>
  )
}

export default function CategoryBudgets({ budgets = [] }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Presupuestos por Categoría</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Seguimiento de límites mensuales</Typography>

      {budgets.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 2 }}>No hay presupuestos configurados.</Typography>
      ) : (
        <Stack spacing={1}>
          {budgets.map((budget) => (
            <BudgetItem
              key={budget.id}
              name={budget.categoryName || 'Sin categoría'}
              spent={Number(budget.spent || 0)}
              limit={Number(budget.limit || 0)}
              color={budget.color || 'primary.main'}
            />
          ))}
        </Stack>
      )}
    </Paper>
  )
}
