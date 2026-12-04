import { Paper, Typography, Stack, TextField, Button } from '@mui/material'

export default function AuthPage() {
  return (
    <Stack spacing={3} maxWidth={480}>
      <div>
        <Typography variant="h4" gutterBottom>Autenticación</Typography>
        <Typography color="text.secondary">Base de UI para registro e inicio de sesión (JWT en hito backend/API).</Typography>
      </div>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <TextField label="Correo electrónico" type="email" fullWidth disabled />
          <TextField label="Contraseña" type="password" fullWidth disabled />
          <Button variant="contained" disabled>Iniciar sesión (próximo hito)</Button>
        </Stack>
      </Paper>
    </Stack>
  )
}
