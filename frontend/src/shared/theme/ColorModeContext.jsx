import { createContext, useContext, useMemo, useState } from 'react'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'

const ColorModeContext = createContext({ mode: 'light', toggleColorMode: () => {} })

export const useColorMode = () => useContext(ColorModeContext)

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: { main: mode === 'light' ? '#1565c0' : '#90caf9' },
    secondary: { main: mode === 'light' ? '#00897b' : '#4db6ac' },
    background: {
      default: mode === 'light' ? '#f5f7fb' : '#0f172a',
      paper: mode === 'light' ? '#ffffff' : '#111827',
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
    MuiCard: { styleOverrides: { root: { boxShadow: 'none', border: '1px solid', borderColor: mode === 'light' ? '#e5e7eb' : '#1f2937' } } },
  },
})

export function AppThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('color-mode') || 'light')

  const colorMode = useMemo(
    () => ({
      mode,
      toggleColorMode: () => {
        setMode((prev) => {
          const next = prev === 'light' ? 'dark' : 'light'
          localStorage.setItem('color-mode', next)
          return next
        })
      },
    }),
    [mode],
  )

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode])

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  )
}
