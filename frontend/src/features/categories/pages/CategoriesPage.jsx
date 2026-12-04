import { Paper, Typography, Stack, Button } from '@mui/material'

export default function CategoriesPage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" gutterBottom>Categorías y Presupuestos</Typography>
        <Typography color="text.secondary">Gestión de categorías personalizadas y límites mensuales.</Typography>
      </div>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Categorías</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>Aquí se implementarán categorías, presupuestos y alertas visuales.</Typography>
        <Button variant="contained" disabled>Nueva categoría (próximo hito)</Button>
      </Paper>
    </Stack>
  )
}
