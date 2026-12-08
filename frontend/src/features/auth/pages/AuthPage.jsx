import { useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Tabs,
  Tab,
  TextField,
  Typography,
} from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import { formatMoney, useFinance } from '../../../shared/state/FinanceContext.jsx'
import { getApiError } from '../../../shared/services/api.js'
import { useLocation, useNavigate } from 'react-router-dom'
import SessionTransition from '../../../shared/components/SessionTransition.jsx'

const fieldSx = {
  '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: 'background.paper' },
  '& .MuiInputLabel-root': { fontSize: 14 },
}

export default function AuthPage() {
  const { user, profile, signIn, signUp, signOut, updateProfile } = useFinance()
  const location = useLocation()
  const navigate = useNavigate()
  const [registering, setRegistering] = useState(() => Boolean(location.state?.register))
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [credentials, setCredentials] = useState({ name: '', email: '', password: '' })
  const [settings, setSettings] = useState(profile)

  useEffect(() => {
    setSettings(profile)
  }, [profile])

  useEffect(() => {
    if (location.state?.register) setRegistering(true)
  }, [location.state?.register])

  const handleAuth = async (event) => {
    event.preventDefault()
    setFormError('')
    if (registering && credentials.password.length < 8) {
      setFormError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    setIsSubmitting(true)
    try {
      if (registering) {
        await signUp({
          name: credentials.name.trim(),
          email: credentials.email.trim().toLowerCase(),
          password: credentials.password,
          currency: profile.currency,
          baseBudget: profile.monthlyBudget,
        })
      } else {
        await signIn(credentials.email.trim().toLowerCase(), credentials.password)
      }
      const destination = location.state?.from
      navigate(destination ? `${destination.pathname}${destination.search}${destination.hash}` : '/dashboard', { replace: true })
    } catch (error) {
      setFormError(getApiError(error, 'No se pudo completar el acceso'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSettings = async (event) => {
    event.preventDefault()
    setNotice('')
    setSavingSettings(true)
    try {
      await updateProfile({ ...settings, monthlyBudget: Number(settings.monthlyBudget) })
      setNotice('Preferencias guardadas correctamente.')
    } catch (error) {
      setNotice(getApiError(error, 'No se pudieron guardar las preferencias'))
    } finally {
      setSavingSettings(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    setNotice('Sesión cerrada.')
    navigate('/', { replace: true })
  }

  if (user) {
    return (
      <Stack spacing={3} sx={{ maxWidth: 640, mx: 'auto' }}>
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>TU CUENTA</Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 650, letterSpacing: '-0.05em' }}>Perfil y preferencias</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>Personaliza cómo organizas tus finanzas.</Typography>
        </Box>
        {notice && <Alert severity="info" onClose={() => setNotice('')} sx={{ borderRadius: 2.5, bgcolor: 'action.hover', color: 'text.primary', '& .MuiAlert-icon': { color: 'text.secondary' } }}>{notice}</Alert>}
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar sx={{ width: 56, height: 56, bgcolor: 'text.primary', color: 'background.paper', fontWeight: 650 }}>{user.name.slice(0, 1).toUpperCase()}</Avatar>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="h6" noWrap sx={{ fontWeight: 650, letterSpacing: '-0.025em' }}>{user.name}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{user.email}</Typography>
              </Box>
              <Button color="inherit" size="small" onClick={handleSignOut}>Salir</Button>
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" sx={{ fontWeight: 650, letterSpacing: '-0.025em' }}>Preferencias financieras</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>Estos valores se guardan en tu cuenta y se aplican a los importes del panel.</Typography>
            <Stack component="form" onSubmit={handleSettings} spacing={2.25}>
              <TextField sx={fieldSx} label="Nombre para mostrar" value={settings.name} onChange={(event) => setSettings({ ...settings, name: event.target.value })} required />
              <TextField sx={fieldSx} select label="Moneda" value={settings.currency} onChange={(event) => setSettings({ ...settings, currency: event.target.value })}>
                <MenuItem value="COP">Peso colombiano (COP)</MenuItem><MenuItem value="USD">Dólar estadounidense (USD)</MenuItem><MenuItem value="EUR">Euro (EUR)</MenuItem>
              </TextField>
              <TextField sx={fieldSx} label="Presupuesto mensual base" type="number" inputProps={{ min: 0 }} value={settings.monthlyBudget} onChange={(event) => setSettings({ ...settings, monthlyBudget: event.target.value })} helperText={`Actual: ${formatMoney(profile.monthlyBudget, profile.currency)}`} required />
              <Button type="submit" variant="contained" color="inherit" disabled={savingSettings} sx={{ minHeight: 46, borderRadius: 2.5, fontWeight: 600 }}>
                {savingSettings ? <CircularProgress size={18} color="inherit" /> : 'Guardar preferencias'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    )
  }

  return (
    <>
      <Grid container spacing={{ xs: 0, md: 3 }} alignItems="stretch" sx={{ maxWidth: 1040, mx: 'auto', minHeight: { md: 590 } }}>
        <Grid size={{ xs: 12, md: 5 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Paper
            elevation={0}
            sx={{
              height: '100%',
              minHeight: 590,
              overflow: 'hidden',
              position: 'relative',
              borderRadius: 5,
              p: 4,
              bgcolor: '#111111',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ position: 'absolute', width: 280, height: 280, right: -120, top: -80, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.06)' }} />
            <Box sx={{ position: 'absolute', width: 220, height: 220, left: -125, bottom: 65, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)' }} />
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ position: 'relative' }}>
              <Avatar variant="rounded" sx={{ width: 38, height: 38, bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: 2.5 }}><AccountBalanceWalletOutlinedIcon fontSize="small" /></Avatar>
              <Typography fontWeight={650} letterSpacing="-0.025em">Finanzas</Typography>
            </Stack>
            <Box sx={{ position: 'relative', my: 5 }}>
              <Typography variant="overline" sx={{ letterSpacing: '0.16em', color: 'rgba(255,255,255,0.58)', fontWeight: 600 }}>MENOS RUIDO. MÁS CLARIDAD.</Typography>
              <Typography variant="h3" sx={{ mt: 1.5, fontWeight: 600, letterSpacing: '-0.065em', lineHeight: 1.08 }}>Tu dinero,<br />en equilibrio.</Typography>
              <Typography sx={{ mt: 2, maxWidth: 300, color: 'rgba(255,255,255,0.66)', lineHeight: 1.7 }}>Un espacio tranquilo para entender tus hábitos y tomar mejores decisiones.</Typography>
            </Box>
            <Paper elevation={0} sx={{ position: 'relative', p: 2.5, borderRadius: 3.5, bgcolor: 'rgba(255,255,255,0.09)', color: 'inherit', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(14px)' }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>TU ESPACIO FINANCIERO</Typography>
              <Typography variant="h4" sx={{ mt: 0.75, fontWeight: 600, letterSpacing: '-0.045em' }}>Privado y seguro</Typography>
              <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.14)' }} />
              <Stack direction="row" justifyContent="space-between"><Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>Acceso con</Typography><Typography variant="caption">JWT + sesión persistente</Typography></Stack>
            </Paper>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stack spacing={3} sx={{ width: '100%', maxWidth: 430, px: { xs: 1, sm: 3, md: 4 } }}>
            <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.14em', fontWeight: 650 }}>BIENVENIDO A FINANZAS</Typography>
              <Typography variant="h4" sx={{ mt: 0.75, fontWeight: 650, letterSpacing: '-0.055em' }}>{registering ? 'Empieza con claridad.' : 'Qué bueno verte.'}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>{registering ? 'Crea tu espacio personal en unos segundos.' : 'Ingresa para continuar con tus finanzas.'}</Typography>
            </Box>

            <Tabs
              value={registering ? 1 : 0}
              onChange={(_, value) => { setRegistering(Boolean(value)); setNotice(''); setFormError('') }}
              variant="fullWidth"
              aria-label="Tipo de acceso"
              sx={{ minHeight: 42, p: 0.5, bgcolor: 'action.hover', borderRadius: 2.5, '& .MuiTabs-indicator': { height: 'calc(100% - 8px)', borderRadius: 2, bgcolor: 'background.paper', boxShadow: '0 1px 4px rgba(0,0,0,0.12)', zIndex: 0 }, '& .MuiTab-root': { minHeight: 38, zIndex: 1, textTransform: 'none', fontWeight: 550, color: 'text.secondary' }, '& .Mui-selected': { color: 'text.primary !important' } }}
            >
              <Tab label="Iniciar sesión" disabled={isSubmitting} />
              <Tab label="Crear cuenta" disabled={isSubmitting} />
            </Tabs>

            {notice && <Alert severity="info" onClose={() => setNotice('')} sx={{ borderRadius: 2.5, bgcolor: 'action.hover', color: 'text.primary', '& .MuiAlert-icon': { color: 'text.secondary' } }}>{notice}</Alert>}
            {location.state?.from && <Alert severity="info" sx={{ borderRadius: 2.5, bgcolor: 'action.hover', color: 'text.primary', '& .MuiAlert-icon': { color: 'text.secondary' } }}>Inicia sesión para continuar a la sección que elegiste.</Alert>}
            {formError && <Alert severity="warning" onClose={() => setFormError('')} sx={{ borderRadius: 2.5 }}>{formError}</Alert>}

            <Stack component="form" onSubmit={handleAuth} spacing={1.75}>
              {registering && <TextField sx={fieldSx} label="Nombre completo" value={credentials.name} onChange={(event) => setCredentials({ ...credentials, name: event.target.value })} required autoComplete="name" autoFocus disabled={isSubmitting} InputProps={{ startAdornment: <InputAdornment position="start"><PersonOutlineRoundedIcon fontSize="small" /></InputAdornment> }} />}
              <TextField sx={fieldSx} label="Correo electrónico" type="email" value={credentials.email} onChange={(event) => { setCredentials({ ...credentials, email: event.target.value }); setFormError('') }} required autoComplete="email" autoFocus={!registering} disabled={isSubmitting} InputProps={{ startAdornment: <InputAdornment position="start"><AlternateEmailRoundedIcon fontSize="small" /></InputAdornment> }} />
              <TextField sx={fieldSx} label="Contraseña" type="password" value={credentials.password} onChange={(event) => { setCredentials({ ...credentials, password: event.target.value }); setFormError('') }} required autoComplete={registering ? 'new-password' : 'current-password'} disabled={isSubmitting} error={Boolean(formError)} helperText={formError || (registering ? 'Usa al menos 8 caracteres, una letra y un número.' : '')} InputProps={{ startAdornment: <InputAdornment position="start"><LockOutlinedIcon fontSize="small" /></InputAdornment> }} />
              <Button type="submit" variant="contained" color="inherit" disabled={isSubmitting} sx={{ minHeight: 48, mt: '8px !important', borderRadius: 2.5, fontWeight: 600 }}>
                {isSubmitting ? <Stack direction="row" alignItems="center" spacing={1}><CircularProgress size={17} color="inherit" /><span>{registering ? 'Creando cuenta…' : 'Iniciando sesión…'}</span></Stack> : registering ? 'Crear mi cuenta' : 'Iniciar sesión'}
              </Button>
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', lineHeight: 1.6, px: 1 }}>
              Tus datos se guardan en la base de datos y tu sesión se protege con tokens JWT.
            </Typography>
          </Stack>
        </Grid>
      </Grid>
      <SessionTransition
        open={isSubmitting}
        title={registering ? 'Creando tu cuenta' : 'Iniciando sesión'}
        caption="Preparando tu espacio financiero…"
      />
    </>
  )
}
