import { Stack, TextField, MenuItem, Box } from '@mui/material'

export default function FiltersBar({
  dateRange,
  setDateRange,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  searchQuery,
  setSearchQuery,
  categories = []
}) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap">
      <TextField
        label="Fecha inicio"
        type="date"
        value={dateRange.start || ''}
        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value || null }))}
        size="small"
      />
      <TextField
        label="Fecha fin"
        type="date"
        value={dateRange.end || ''}
        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value || null }))}
        size="small"
      />
      <TextField
        select
        label="Tipo"
        value={typeFilter}
        onChange={(e) => setTypeFilter(e.target.value)}
        size="small"
        sx={{ minWidth: 140 }}
      >
        <MenuItem value="ALL">Todos</MenuItem>
        <MenuItem value="INCOME">Ingresos</MenuItem>
        <MenuItem value="EXPENSE">Gastos</MenuItem>
      </TextField>
      <TextField
        select
        label="Categoría"
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
        size="small"
        sx={{ minWidth: 160 }}
      >
        <MenuItem value="ALL">Todas</MenuItem>
        {categories.map((cat) => (
          <MenuItem key={cat.id} value={cat.id}>
            {cat.name}
          </MenuItem>
        ))}
      </TextField>
      <Box sx={{ flexGrow: 1 }} />
      <TextField
        label="Buscar"
        placeholder="Buscar en descripción..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        size="small"
        sx={{ minWidth: 200 }}
      />
    </Stack>
  )
}
