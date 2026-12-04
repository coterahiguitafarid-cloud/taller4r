import { createContext, useContext, useMemo, useState } from 'react'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'

const ColorModeContext = createContext({ mode: 'light', toggleColorMode: () => {} })

export const useColorMode = () => useContext(ColorModeContext)

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: { main: mode === 'light' ? '#111111' : '#f5f5f5' },
    secondary: { main: mode === 'light' ? '#666666' : '#bdbdbd' },
    background: {
      default: mode === 'light' ? '#f5f5f7' : '#101012',
      paper: mode === 'light' ? '#ffffff' : '#1a1a1c',
    },
    text: {
      primary: mode === 'light' ? '#1d1d1f' : '#f5f5f7',
      secondary: mode === 'light' ? '#6e6e73' : '#a1a1a6',
    },
    divider: mode === 'light' ? '#e8e8ed' : '#303034',
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif',
    h1: { fontWeight: 650, letterSpacing: '-0.055em' },
    h2: { fontWeight: 650, letterSpacing: '-0.05em' },
    h3: { fontWeight: 650, letterSpacing: '-0.045em' },
    h4: { fontWeight: 650, letterSpacing: '-0.04em' },
    h5: { fontWeight: 650, letterSpacing: '-0.03em' },
    h6: { fontWeight: 600, letterSpacing: '-0.02em' },
    button: { letterSpacing: '-0.01em' },
    body2: { lineHeight: 1.55 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth' },
        body: { transition: 'background-color 220ms ease, color 220ms ease' },
        '@media (prefers-reduced-motion: reduce)': {
          html: { scrollBehavior: 'auto' },
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          minHeight: 40,
          transition: 'transform 160ms ease, background-color 180ms ease, box-shadow 180ms ease',
          '&:active': { transform: 'scale(0.98)' },
        },
        contained: {
          backgroundColor: mode === 'light' ? '#1d1d1f' : '#f5f5f7',
          color: mode === 'light' ? '#ffffff' : '#1d1d1f',
          boxShadow: 'none',
          '&:hover': { backgroundColor: mode === 'light' ? '#333336' : '#dedee3', boxShadow: 'none' },
        },
        outlined: { borderColor: mode === 'light' ? '#d2d2d7' : '#48484d' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: mode === 'light' ? '0 2px 10px rgba(0,0,0,0.025)' : 'none',
          border: '1px solid',
          borderColor: mode === 'light' ? '#e8e8ed' : '#303034',
          borderRadius: 20,
          backgroundImage: 'none',
          transition: 'border-color 180ms ease, box-shadow 180ms ease, background-color 220ms ease',
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 13 } } },
    MuiIconButton: { styleOverrides: { root: { transition: 'transform 160ms ease, background-color 180ms ease', '&:active': { transform: 'scale(0.92)' } } } },
    MuiLinearProgress: { styleOverrides: { bar: { transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)' } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: mode === 'light' ? '#ededf0' : '#303034', padding: '14px 16px' },
        head: { color: mode === 'light' ? '#6e6e73' : '#a1a1a6', fontSize: 12, fontWeight: 600, backgroundColor: mode === 'light' ? '#fafafa' : '#202023' },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 22, backgroundImage: 'none' } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 9 } } },
    MuiBottomNavigation: { styleOverrides: { root: { height: 64, backdropFilter: 'blur(20px)', backgroundColor: mode === 'light' ? 'rgba(255,255,255,0.86)' : 'rgba(26,26,28,0.88)' } } },
    MuiBottomNavigationAction: { styleOverrides: { root: { color: mode === 'light' ? '#86868b' : '#8e8e93', '&.Mui-selected': { color: mode === 'light' ? '#1d1d1f' : '#f5f5f7' } } } },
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
