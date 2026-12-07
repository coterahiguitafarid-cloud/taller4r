import { useMemo, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import { useTransactions } from '../hooks/useTransactions.js'
import { useCategories } from '../../categories/hooks/useCategories.js'
import { useAuth } from '../../auth/hooks/useAuth.jsx'
import { formatMoney } from '../../../shared/utils/format.js'
import { getApiError } from '../../../shared/services/api.js'

const empty = { amount: '', description: '', date: new Date().toISOString().slice(0, 10), type: 'EXPENSE', categoryId: '' }

export default function TransactionsPage() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const { categories } = useCategories()
  const { transactions, filters, setFilters, loading, error, reload, applyFilters, saveTransaction, deleteTransaction } = useTransactions()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [localSearch, setLocalSearch] = useState(filters.search || '')

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const openNew = () => { setEditing(null); setForm({ ...empty, categoryId: categories[0]?.id || '' }); setFormError(''); setOpen(true) }
  const openEdit = (t) => { setEditing(t); setForm({ amount: t.amount, description: t.description || '', date: String(t.date).slice(0, 10), type: t.type, categoryId: t.categoryId }); setFormError(''); setOpen(true) }
  const close = () => { if (!saving) setOpen(false) }

  const handleSave = async () => {
    setSaving(true)
    setFormError('')
    try {
      await saveTransaction({ ...(editing ? { id: editing.id } : {}), ...form })
      setOpen(false)
      reload()
    } catch (e) {
      setFormError(getApiError(e, 'No se pudo guardar la transacción'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta transacción?')) return
    try { await deleteTransaction(id) } catch (e) { alert(getApiError(e)) }
  }

  const onFilterChange = (name, value) => {
    const next = { ...filters, [name]: value }
    setFilters(next)
  }

  const apply = () => applyFilters({ ...filters, search: localSearch })

  const rows = useMemo(() => transactions, [transactions])

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
        <div>
          <Typography variant="h4" gutterBottom>Transacciones</Typography>
          <Typography color="text.secondary">Registra y filtra tus ingresos y gastos.</Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew} disabled={categories.length === 0}>
          Nueva transacción
        </Button>
      </Stack>

      {categories.length === 0 && <Alert severity="info">Primero crea una categoría para poder registrar transacciones.</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
            <TextField label="Buscar" value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} size="small" fullWidth />
            <TextField select label="Tipo" value={filters.type} onChange={(e) => onFilterChange('type', e.target.value)} size="small" sx={{ minWidth: 140 }}>
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="INCOME">Ingreso</MenuItem>
              <MenuItem value="EXPENSE">Gasto</MenuItem>
            </TextField>
            <TextField select label="Categoría" value={filters.categoryId} onChange={(e) => onFilterChange('categoryId', e.target.value)} size="small" sx={{ minWidth: 180 }}>
              <MenuItem value="">Todas</MenuItem>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField label="Desde" type="date" value={filters.from} onChange={(e) => onFilterChange('from', e.target.value)} size="small" InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
            <TextField label="Hasta" type="date" value={filters.to} onChange={(e) => onFilterChange('to', e.target.value)} size="small" InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
            <Button variant="outlined" onClick={apply}>Filtrar</Button>
          </Stack>
        </CardContent>
      </Card>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!loading && rows.length === 0 && (
              <TableRow><TableCell colSpan={6}><Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>No hay transacciones.</Typography></TableCell></TableRow>
            )}
            {rows.map((t) => (
              <TableRow key={t.id} hover>
                <TableCell>{String(t.date).slice(0, 10)}</TableCell>
                <TableCell>{t.description || '-'}</TableCell>
                <TableCell>{t.category?.name || '-'}</TableCell>
                <TableCell>
                  <Chip size="small" label={t.type === 'INCOME' ? 'Ingreso' : 'Gasto'} color={t.type === 'INCOME' ? 'success' : 'error'} variant="outlined" />
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: t.type === 'INCOME' ? 'success.main' : 'error.main' }}>
                  {t.type === 'INCOME' ? '+' : '-'}{formatMoney(t.amount, currency)}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => openEdit(t)} aria-label="editar"><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(t.id)} aria-label="eliminar" color="error"><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Editar transacción' : 'Nueva transacción'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField select label="Tipo" name="type" value={form.type} onChange={onChange} fullWidth>
              <MenuItem value="INCOME">Ingreso</MenuItem>
              <MenuItem value="EXPENSE">Gasto</MenuItem>
            </TextField>
            <TextField label="Monto" name="amount" type="number" value={form.amount} onChange={onChange} fullWidth inputProps={{ min: 0, step: '0.01' }} required />
            <TextField label="Descripción" name="description" value={form.description} onChange={onChange} fullWidth />
            <TextField label="Fecha" name="date" type="date" value={form.date} onChange={onChange} fullWidth InputLabelProps={{ shrink: true }} required />
            <TextField select label="Categoría" name="categoryId" value={form.categoryId} onChange={onChange} fullWidth required>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.categoryId}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
