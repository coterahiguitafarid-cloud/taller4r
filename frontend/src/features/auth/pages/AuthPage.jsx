import { useState } from 'react'
import { Alert, Box, Button, Card, CardContent, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { getApiError } from '../../../shared/services/api.js'

const currencies = ['USD', 'EUR', 'MXN', 'COP', 'ARS', 'CLP', 'PEN']

export default function AuthPage() {
  const { login, register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', currency: 'USD', baseBudget: '' })

  if (isAuthenticated) {
    // already logged in
  }

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 0) {
        await login(form.email, form.password)
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          currency: form.currency,
          baseBudget: form.baseBudget === '' ? null : Number(form.baseBudget),
        })
      }
      navigate('/')
    } catch (err) {
      setError(getApiError(err, 'No se pudo completar la acción'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto' }}>
      <Stack spacing={3}>
        <div>
          <Typography variant="h4" gutterBottom>{tab === 0 ? 'Iniciar sesión' : 'Crear cuenta'}</Typography>
          <Typography color="text.secondary">
            {tab === 0 ? 'Accede para administrar tus finanzas.' : 'Regístrate para empezar a controlar tus ingresos y gastos.'}
          </Typography>
        </div>
        <Card>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Tabs value={tab} onChange={(_, v) => { setTab(v); setError('') }} sx={{ mb: 2 }}>
              <Tab label="Ingresar" />
              <Tab label="Registrarse" />
            </Tabs>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Stack component="form" spacing={2} onSubmit={handleSubmit}>
              {tab === 1 && (
                <TextField label="Nombre" name="name" value={form.name} onChange={onChange} required fullWidth />
              )}
              <TextField label="Correo electrónico" name="email" type="email" value={form.email} onChange={onChange} required fullWidth />
              <TextField label="Contraseña" name="password" type="password" value={form.password} onChange={onChange} required fullWidth helperText={tab === 1 ? 'Mínimo 8 caracteres, incluye letra y número.' : ''} />
              {tab === 1 && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField select label="Moneda" name="currency" value={form.currency} onChange={onChange} fullWidth>
                    {currencies.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </TextField>
                  <TextField label="Presupuesto base (opcional)" name="baseBudget" type="number" value={form.baseBudget} onChange={onChange} fullWidth inputProps={{ min: 0, step: '0.01' }} />
                </Stack>
              )}
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Procesando...' : tab === 0 ? 'Iniciar sesión' : 'Crear cuenta'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  )
}
