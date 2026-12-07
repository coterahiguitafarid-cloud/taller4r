import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, Stack, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { formatMoney, useFinance } from '../../../shared/state/FinanceContext.jsx'
import { getApiError } from '../../../shared/services/api.js'

const emptyForm = { description: '', amount: '', type: 'expense', categoryId: '', date: new Date().toISOString().slice(0, 10) }

export default function TransactionsPage() {
  const { transactions, categories, profile, loading, filterTransactions, saveTransaction, deleteTransaction } = useFinance()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [actionError, setActionError] = useState('')

  const apiParams = useMemo(() => {
    const params = {}
    if (search.trim()) params.search = search.trim()
    if (typeFilter !== 'all') params.type = typeFilter.toUpperCase()
    if (categoryFilter !== 'all') params.categoryId = categoryFilter
    if (fromDate) params.from = fromDate
    if (toDate) params.to = toDate
    return params
  }, [search, typeFilter, categoryFilter, fromDate, toDate])

  useEffect(() => {
    const timer = window.setTimeout(() => filterTransactions(apiParams), 250)
    return () => window.clearTimeout(timer)
  }, [apiParams, filterTransactions])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setActionError(''); setDialogOpen(true) }
  const openEdit = (item) => { setEditing(item); setForm({ ...item, amount: String(item.amount) }); setActionError(''); setDialogOpen(true) }
  const closeDialog = () => setDialogOpen(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionError('')
    try {
      await saveTransaction({ ...form, ...(editing ? { id: editing.id } : {}), amount: Number(form.amount) }, apiParams)
      closeDialog()
    } catch (error) {
      setActionError(getApiError(error, 'No se pudo guardar el movimiento'))
    }
  }

  const handleDelete = async (id) => {
    setActionError('')
    try {
      await deleteTransaction(id, apiParams)
    } catch (error) {
      setActionError(getApiError(error, 'No se pudo eliminar el movimiento'))
    }
  }

  const formCategories = categories.filter((category) => category.type === form.type)

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2}>
        <BoxHeader title="Movimientos" subtitle="Todos tus ingresos y gastos, en un solo lugar." />
        <Button variant="contained" color="inherit" startIcon={<AddRoundedIcon />} onClick={openCreate}>Nuevo movimiento</Button>
      </Stack>

      {actionError && <Alert severity="warning" onClose={() => setActionError('')} sx={{ borderRadius: 2.5 }}>{actionError}</Alert>}

      <Card sx={{ borderRadius: 3 }}><CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth size="small" label="Buscar" value={search} onChange={(event) => setSearch(event.target.value)} /></Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2 }}><FormControl fullWidth size="small"><InputLabel>Tipo</InputLabel><Select label="Tipo" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><MenuItem value="all">Todos</MenuItem><MenuItem value="income">Ingreso</MenuItem><MenuItem value="expense">Gasto</MenuItem></Select></FormControl></Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}><FormControl fullWidth size="small"><InputLabel>Categoría</InputLabel><Select label="Categoría" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><MenuItem value="all">Todas</MenuItem>{categories.map((category) => <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>)}</Select></FormControl></Grid>
          <Grid size={{ xs: 6, sm: 3, md: 2.25 }}><TextField fullWidth size="small" type="date" label="Desde" InputLabelProps={{ shrink: true }} value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></Grid>
          <Grid size={{ xs: 6, sm: 3, md: 2.25 }}><TextField fullWidth size="small" type="date" label="Hasta" InputLabelProps={{ shrink: true }} value={toDate} onChange={(event) => setToDate(event.target.value)} /></Grid>
        </Grid>
        {loading && <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.5 }}><CircularProgress size={15} /><Typography variant="caption" color="text.secondary">Actualizando…</Typography></Stack>}
      </CardContent></Card>

      <Stack spacing={1.25} sx={{ display: { xs: 'flex', sm: 'none' } }}>
        {transactions.map((item) => {
          const category = categories.find((entry) => entry.id === item.categoryId)
          return <Card key={item.id} sx={{ borderRadius: 3 }}><CardContent sx={{ p: 2 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body1" fontWeight={600} noWrap>{item.description}</Typography>
                <Typography variant="caption" color="text.secondary">{category?.name ?? 'Sin categoría'} · {item.date} · {item.type === 'income' ? 'Ingreso' : 'Gasto'}</Typography>
              </Box>
              <Typography variant="body2" fontWeight={650} sx={{ whiteSpace: 'nowrap' }}>{item.type === 'income' ? '+' : '−'}{formatMoney(item.amount, profile.currency)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
              <IconButton aria-label={`Editar ${item.description}`} onClick={() => openEdit(item)} size="small"><EditOutlinedIcon fontSize="small" /></IconButton>
              <IconButton aria-label={`Eliminar ${item.description}`} onClick={() => handleDelete(item.id)} size="small"><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
            </Stack>
          </CardContent></Card>
        })}
        {transactions.length === 0 && <Card sx={{ borderRadius: 3 }}><CardContent sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>No hay movimientos que coincidan con estos filtros.</CardContent></Card>}
      </Stack>

      <Card sx={{ borderRadius: 3, overflow: 'hidden', display: { xs: 'none', sm: 'block' } }}>
        <TableContainer>
          <Table>
            <TableHead><TableRow><TableCell>Descripción</TableCell><TableCell>Categoría</TableCell><TableCell>Fecha</TableCell><TableCell>Tipo</TableCell><TableCell align="right">Monto</TableCell><TableCell align="right">Acciones</TableCell></TableRow></TableHead>
            <TableBody>{transactions.map((item) => {
              const category = categories.find((entry) => entry.id === item.categoryId)
              return <TableRow key={item.id} hover>
                <TableCell sx={{ fontWeight: 550 }}>{item.description}</TableCell>
                <TableCell>{category?.name ?? 'Sin categoría'}</TableCell>
                <TableCell>{item.date}</TableCell>
                <TableCell>{item.type === 'income' ? 'Ingreso' : 'Gasto'}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{item.type === 'income' ? '+' : '−'}{formatMoney(item.amount, profile.currency)}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label={`Editar ${item.description}`} onClick={() => openEdit(item)} size="small"><EditOutlinedIcon fontSize="small" /></IconButton>
                  <IconButton aria-label={`Eliminar ${item.description}`} onClick={() => handleDelete(item.id)} size="small"><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            })}{transactions.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>No hay movimientos que coincidan con estos filtros.</TableCell></TableRow>}</TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Editar movimiento' : 'Nuevo movimiento'}</DialogTitle>
        <Stack component="form" onSubmit={handleSubmit}>
          <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Descripción" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required autoFocus />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Monto" type="number" inputProps={{ min: 1, step: 'any' }} value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><FormControl fullWidth><InputLabel>Tipo</InputLabel><Select label="Tipo" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value, categoryId: '' })}><MenuItem value="expense">Gasto</MenuItem><MenuItem value="income">Ingreso</MenuItem></Select></FormControl></Grid>
            </Grid>
            <FormControl fullWidth required><InputLabel>Categoría</InputLabel><Select label="Categoría" value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>{formCategories.map((category) => <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>)}</Select></FormControl>
            <TextField label="Fecha" type="date" InputLabelProps={{ shrink: true }} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
          </Stack></DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}><Button color="inherit" onClick={closeDialog}>Cancelar</Button><Button variant="contained" color="inherit" type="submit">Guardar</Button></DialogActions>
        </Stack>
      </Dialog>
    </Stack>
  )
}

function BoxHeader({ title, subtitle }) {
  return <Stack><Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.13em', fontWeight: 600 }}>FINANZAS PERSONALES</Typography><Typography variant="h4" sx={{ mt: 0.5, fontWeight: 650, letterSpacing: '-0.05em' }}>{title}</Typography><Typography color="text.secondary" sx={{ mt: 0.75 }}>{subtitle}</Typography></Stack>
}
