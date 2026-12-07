import { useMemo, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, Grid, IconButton, LinearProgress, MenuItem, Stack, TextField, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { useCategories } from '../hooks/useCategories.js'
import { useBudgets } from '../hooks/useBudgets.js'
import { useTransactions } from '../../transactions/hooks/useTransactions.js'
import { useAuth } from '../../auth/hooks/useAuth.jsx'
import { formatMoney, monthValue } from '../../../shared/utils/format.js'
import { getApiError } from '../../../shared/services/api.js'

const emptyCat = { name: '', color: '#1976d2' }

export default function CategoriesPage() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const month = monthValue(now)

  const { categories, loading, error, saveCategory, deleteCategory } = useCategories()
  const { budgets, saveBudget, deleteBudget } = useBudgets(currentMonth, currentYear)
  const { transactions } = useTransactions({ from: `${month}-01`, to: `${month}-31` })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyCat)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [budgetOpen, setBudgetOpen] = useState(false)
  const [budgetForm, setBudgetForm] = useState({ categoryId: '', limit: '' })
  const [budgetError, setBudgetError] = useState('')
  const [budgetSaving, setBudgetSaving] = useState(false)

  const spentByCategory = useMemo(() => {
    const map = {}
    for (const t of transactions) {
      if (t.type !== 'EXPENSE') continue
      map[t.categoryId] = (map[t.categoryId] || 0) + Number(t.amount)
    }
    return map
  }, [transactions])

  const budgetByCategory = useMemo(() => {
    const map = {}
    for (const b of budgets) map[b.categoryId] = b
    return map
  }, [budgets])

  const openNew = () => { setEditing(null); setForm(emptyCat); setFormError(''); setOpen(true) }
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, color: c.color || '#1976d2' }); setFormError(''); setOpen(true) }

  const handleSave = async () => {
    setSaving(true); setFormError('')
    try {
      await saveCategory(editing ? { id: editing.id, ...form } : form)
      setOpen(false)
    } catch (e) { setFormError(getApiError(e, 'No se pudo guardar la categoría')) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta categoría?')) return
    try { await deleteCategory(id) } catch (e) { alert(getApiError(e, 'No se pudo eliminar (puede tener transacciones asociadas)')) }
  }

  const openBudget = (categoryId) => {
    const existing = budgetByCategory[categoryId]
    setBudgetForm({ categoryId, limit: existing?.limit ?? '' })
    setBudgetError('')
    setBudgetOpen(true)
  }

  const handleSaveBudget = async () => {
    setBudgetSaving(true); setBudgetError('')
    try {
      await saveBudget({ categoryId: budgetForm.categoryId, month: currentMonth, year: currentYear, limit: budgetForm.limit })
      setBudgetOpen(false)
    } catch (e) { setBudgetError(getApiError(e, 'No se pudo guardar el presupuesto')) }
    finally { setBudgetSaving(false) }
  }

  const handleDeleteBudget = async (id) => {
    if (!window.confirm('¿Eliminar este presupuesto?')) return
    try { await deleteBudget(id) } catch (e) { alert(getApiError(e)) }
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
        <div>
          <Typography variant="h4" gutterBottom>Categorías y Presupuestos</Typography>
          <Typography color="text.secondary">Organiza tus gastos y define límites mensuales.</Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>Nueva categoría</Button>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={2}>
        {!loading && categories.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: 3 }}><Typography color="text.secondary">No hay categorías. Crea la primera para empezar.</Typography></Paper>
          </Grid>
        )}
        {categories.map((c) => {
          const spent = spentByCategory[c.id] || 0
          const budget = budgetByCategory[c.id]
          const limit = budget ? Number(budget.limit) : 0
          const ratio = limit > 0 ? (spent / limit) * 100 : 0
          const exceeded = limit > 0 && spent > limit
          return (
            <Grid key={c.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: c.color || 'primary.main', flexShrink: 0 }} />
                        <Typography variant="h6" noWrap>{c.name}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Gasto del mes: {formatMoney(spent, currency)}
                      </Typography>
                    </Box>
                    <Stack direction="row">
                      <IconButton size="small" onClick={() => openEdit(c)} aria-label="editar"><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(c.id)} aria-label="eliminar"><DeleteIcon fontSize="small" /></IconButton>
                    </Stack>
                  </Stack>

                  <Divider sx={{ my: 1.5 }} />

                  {budget ? (
                    <Stack spacing={1}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2">Límite mensual: {formatMoney(limit, currency)}</Typography>
                        <Stack direction="row" spacing={0.5}>
                          <Button size="small" onClick={() => openBudget(c.id)}>Editar</Button>
                          <Button size="small" color="error" onClick={() => handleDeleteBudget(budget.id)}>Quitar</Button>
                        </Stack>
                      </Stack>
                      <LinearProgress variant="determinate" value={Math.min(ratio, 100)} color={exceeded ? 'error' : ratio >= 80 ? 'warning' : 'primary'} sx={{ height: 8, borderRadius: 4 }} />
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" color="text.secondary">{Math.round(ratio)}% usado</Typography>
                        {exceeded && <Chip size="small" color="error" label="Presupuesto excedido" />}
                        {!exceeded && ratio >= 80 && <Chip size="small" color="warning" label="Cerca del límite" />}
                      </Stack>
                    </Stack>
                  ) : (
                    <Button size="small" variant="outlined" onClick={() => openBudget(c.id)}>Asignar presupuesto</Button>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Dialog open={open} onClose={() => !saving && setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{editing ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Nombre" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} fullWidth required />
            <TextField label="Color" type="color" value={form.color} onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))} fullWidth InputLabelProps={{ shrink: true }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.name.trim()}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={budgetOpen} onClose={() => !budgetSaving && setBudgetOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Presupuesto mensual ({currentMonth}/{currentYear})</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {budgetError && <Alert severity="error">{budgetError}</Alert>}
            <TextField select label="Categoría" value={budgetForm.categoryId} onChange={(e) => setBudgetForm((p) => ({ ...p, categoryId: e.target.value }))} fullWidth>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField label="Límite mensual" type="number" value={budgetForm.limit} onChange={(e) => setBudgetForm((p) => ({ ...p, limit: e.target.value }))} fullWidth inputProps={{ min: 0, step: '0.01' }} required />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBudgetOpen(false)} disabled={budgetSaving}>Cancelar</Button>
          <Button onClick={handleSaveBudget} variant="contained" disabled={budgetSaving || !budgetForm.categoryId || !budgetForm.limit}>{budgetSaving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
