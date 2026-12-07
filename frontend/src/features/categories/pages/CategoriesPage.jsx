import { useMemo, useState } from 'react'
import {
  Alert, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControl, Grid, IconButton, InputLabel, LinearProgress, MenuItem, Select, Stack,
  TextField, Typography,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { formatMoney, useFinance } from '../../../shared/state/FinanceContext.jsx'

const emptyCategory = { name: '', type: 'expense', budget: '' }

export default function CategoriesPage() {
  const { categories, transactions, profile, saveCategory, deleteCategory } = useFinance()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyCategory)
  const month = new Date().toISOString().slice(0, 7)
  const expenseCategories = categories.filter((category) => category.type === 'expense')
  const spentByCategory = useMemo(() => transactions
    .filter((item) => item.type === 'expense' && item.date.startsWith(month))
    .reduce((totals, item) => ({ ...totals, [item.categoryId]: (totals[item.categoryId] ?? 0) + Number(item.amount) }), {}), [transactions, month])

  const openCreate = () => { setEditing(null); setForm(emptyCategory); setOpen(true) }
  const openEdit = (category) => { setEditing(category); setForm({ ...category, budget: String(category.budget ?? '') }); setOpen(true) }
  const handleSubmit = (event) => {
    event.preventDefault()
    saveCategory({ ...form, ...(editing ? { id: editing.id } : {}), budget: form.type === 'expense' ? Number(form.budget || 0) : 0 })
    setOpen(false)
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2}>
        <Stack><Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.13em', fontWeight: 600 }}>ORGANIZA TU DINERO</Typography><Typography variant="h4" sx={{ mt: 0.5, fontWeight: 650, letterSpacing: '-0.05em' }}>Categorías y presupuestos</Typography><Typography color="text.secondary" sx={{ mt: 0.75 }}>Define límites mensuales y sigue tus gastos.</Typography></Stack>
        <Button variant="contained" color="inherit" startIcon={<AddRoundedIcon />} onClick={openCreate}>Nueva categoría</Button>
      </Stack>

      <Alert severity="info" sx={{ borderRadius: 2.5, bgcolor: 'action.hover', color: 'text.primary', '& .MuiAlert-icon': { color: 'text.secondary' } }}>
        Seguimiento del presupuesto de {new Intl.DateTimeFormat('es-CO', { month: 'long', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))}.
      </Alert>

      <Grid container spacing={2}>
        {expenseCategories.map((category) => {
          const spent = spentByCategory[category.id] ?? 0
          const budget = Number(category.budget) || 0
          const ratio = budget ? (spent / budget) * 100 : 0
          const exceeded = budget > 0 && spent > budget
          const warning = budget > 0 && ratio >= 80 && !exceeded
          return <Grid key={category.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ height: '100%', borderRadius: 3 }}><CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Stack spacing={0.75}><Typography variant="h6" sx={{ fontWeight: 650 }}>{category.name}</Typography><Chip size="small" label={exceeded ? 'Presupuesto superado' : warning ? 'Cerca del límite' : 'Gasto mensual'} sx={{ width: 'fit-content', bgcolor: exceeded ? 'text.primary' : 'action.hover', color: exceeded ? 'background.paper' : 'text.secondary', fontWeight: 550 }} /></Stack>
                <Stack direction="row"><IconButton aria-label={`Editar ${category.name}`} size="small" onClick={() => openEdit(category)}><EditOutlinedIcon fontSize="small" /></IconButton><IconButton aria-label={`Eliminar ${category.name}`} size="small" onClick={() => deleteCategory(category.id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Stack>
              </Stack>
              <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ mt: 3, mb: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 650, letterSpacing: '-0.04em' }}>{formatMoney(spent, profile.currency)}</Typography>
                <Typography variant="caption" color="text.secondary">de {formatMoney(budget, profile.currency)}</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={Math.min(ratio, 100)} sx={{ height: 8, borderRadius: 8, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 8, bgcolor: exceeded ? '#111111' : warning ? '#777777' : '#333333' } }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>{budget ? `${Math.round(ratio)}% utilizado` : 'Sin límite de gasto definido'}</Typography>
            </CardContent></Card>
          </Grid>
        })}
      </Grid>

      <Card sx={{ borderRadius: 3 }}><CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" sx={{ fontWeight: 650, mb: 2 }}>Todas las categorías</Typography>
        <Stack spacing={0} divider={<Divider flexItem />}>
          {categories.map((category) => <Stack key={category.id} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.75 }}>
            <Stack><Typography variant="body2" fontWeight={550}>{category.name}</Typography><Typography variant="caption" color="text.secondary">{category.type === 'income' ? 'Ingreso' : 'Gasto'}{category.type === 'expense' ? ` · Límite ${formatMoney(category.budget, profile.currency)}` : ''}</Typography></Stack>
            <Stack direction="row"><IconButton aria-label={`Editar ${category.name}`} size="small" onClick={() => openEdit(category)}><EditOutlinedIcon fontSize="small" /></IconButton><IconButton aria-label={`Eliminar ${category.name}`} size="small" onClick={() => deleteCategory(category.id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Stack>
          </Stack>)}
        </Stack>
      </CardContent></Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{editing ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        <Stack component="form" onSubmit={handleSubmit}>
          <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Nombre" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required autoFocus />
            <FormControl><InputLabel>Tipo</InputLabel><Select label="Tipo" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><MenuItem value="expense">Gasto</MenuItem><MenuItem value="income">Ingreso</MenuItem></Select></FormControl>
            {form.type === 'expense' && <TextField label="Presupuesto mensual" type="number" inputProps={{ min: 0 }} value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} />}
          </Stack></DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}><Button color="inherit" onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" color="inherit" variant="contained">Guardar</Button></DialogActions>
        </Stack>
      </Dialog>
    </Stack>
  )
}
