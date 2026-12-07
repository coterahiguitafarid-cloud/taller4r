import { Backdrop, Box, CircularProgress, Stack, Typography } from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'

export default function SessionTransition({ open, title, caption = 'Preparando tu espacio financiero…' }) {
  return (
    <Backdrop
      open={open}
      transitionDuration={350}
      sx={{ zIndex: (theme) => theme.zIndex.modal + 1, bgcolor: 'rgba(0, 0, 0, 0.72)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
    >
      <Stack
        role="status"
        aria-live="polite"
        alignItems="center"
        spacing={2.25}
        sx={{
          width: 'min(340px, calc(100vw - 40px))',
          px: 4,
          py: 4.5,
          borderRadius: 5,
          bgcolor: 'background.paper',
          color: 'text.primary',
          textAlign: 'center',
          boxShadow: '0 30px 100px rgba(0,0,0,0.32)',
          animation: 'loaderEnter 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
          '@keyframes loaderEnter': {
            from: { opacity: 0, transform: 'translateY(12px) scale(0.96)' },
            to: { opacity: 1, transform: 'translateY(0) scale(1)' },
          },
        }}
      >
        <Box sx={{
          width: 66,
          height: 66,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 3.5,
          bgcolor: 'text.primary',
          color: 'background.paper',
          animation: 'logoPulse 1.05s ease-in-out infinite alternate',
          '@keyframes logoPulse': {
            from: { transform: 'scale(0.94)', boxShadow: '0 0 0 0 rgba(120,120,120,0.12)' },
            to: { transform: 'scale(1.04)', boxShadow: '0 0 0 12px rgba(120,120,120,0.08)' },
          },
        }}>
          <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 31 }} />
        </Box>
        <CircularProgress size={44} thickness={3.5} sx={{ color: 'text.primary', my: 0.5 }} aria-label="Cargando" />
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 650, letterSpacing: '-0.025em' }}>{title}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{caption}</Typography>
        </Box>
      </Stack>
    </Backdrop>
  )
}
