import { useState } from 'react'
import { Alert, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useAuth } from '../../auth/hooks/useAuth.jsx'
import { api, getApiError } from '../../../shared/services/api.js'

const currencies = ['USD', 'EUR', 'MXN', 'COP', 'ARS', 'CLP', 'PEN']

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    currency: user?.currency || 'USD',
    baseBudget: user?.baseBudget ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setOk('')
    try {
      const { data } = await api.patch('/users/me', {
        name: form.name,
        currency: form.currency,
        baseBudget: form.baseBudget === '' ? null : Number(form.baseBudget),
      })
      setUser(data.user)
      localStorage.setItem('user', JSON.stringify(data.user))
      setOk('Perfil actualizado correctamente.')
    } catch (err) {
      setError(getApiError(err, 'No se pudo actualizar el perfil'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={3} maxWidth={560}>
      <div>
        <Typography variant="h4" gutterBottom>Perfil</Typography>
        <Typography color="text.secondary">Configura tu moneda y presupuesto base.</Typography>
      </div>
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {ok && <Alert severity="success" sx={{ mb: 2 }}>{ok}</Alert>}
          <Stack component="form" spacing={2} onSubmit={handleSubmit}>
            <TextField label="Nombre" name="name" value={form.name} onChange={onChange} required fullWidth />
            <TextField label="Correo electrónico" value={user?.email || ''} fullWidth disabled helperText="El correo no se puede cambiar." />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField select label="Moneda" name="currency" value={form.currency} onChange={onChange} fullWidth>
                {currencies.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <TextField label="Presupuesto base mensual" name="baseBudget" type="number" value={form.baseBudget} onChange={onChange} fullWidth inputProps={{ min: 0, step: '0.01' }} />
            </Stack>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
