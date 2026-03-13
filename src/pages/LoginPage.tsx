import { useEffect, useState } from 'react'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import LoginIcon from '@mui/icons-material/Login'
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const loginTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f766e',
    },
    secondary: {
      main: '#ff7a59',
    },
    background: {
      default: '#edf2f8',
      paper: '#ffffff',
    },
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: 'Space Grotesk, Segoe UI, Tahoma, sans-serif',
    h3: {
      fontSize: '2.2rem',
      lineHeight: 1.15,
      fontWeight: 700,
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'medium',
      },
    },
    MuiFormControl: {
      defaultProps: {
        size: 'medium',
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
          fontWeight: 700,
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'radial-gradient(circle at 10% 8%, rgba(15, 118, 110, 0.24), transparent 34%), radial-gradient(circle at 90% 15%, rgba(255, 122, 89, 0.22), transparent 30%), linear-gradient(180deg, #f7f9fc 0%, #eaf0f7 100%)',
          minHeight: '100vh',
        },
      },
    },
  },
})

export const LoginPage = () => {
  const navigate = useNavigate()
  const { isAuthenticated, login, session } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (!isAuthenticated || !session) {
      return
    }

    navigate('/warehouse', { replace: true })
  }, [isAuthenticated, navigate, session])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      await login({ email, password })
      navigate('/warehouse', { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Giris yapilirken beklenmeyen bir hata olustu.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ThemeProvider theme={loginTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2.5, py: 4 }}>
        <Paper
          elevation={0}
          sx={{
            width: 'min(520px, 100%)',
            border: '1px solid #d9e2ef',
            borderRadius: 5,
            boxShadow: '0 28px 68px rgba(15, 23, 42, 0.12)',
            p: { xs: 2.5, md: 3.25 },
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Container disableGutters>
            <Stack spacing={2.25} component="form" onSubmit={handleSubmit}>
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={700}>
                  Giris Yap
                </Typography>
                <Typography color="text.secondary">
                  Hesabina giris yaparak dogrudan kullanici paneline yonlendirilirsin.
                </Typography>
              </Stack>

              {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

              <TextField
                label="Email or Username"
                type="text"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                fullWidth
              />

              <TextField
                label="Sifre"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                fullWidth
                InputProps={{
                  startAdornment: <LockRoundedIcon sx={{ fontSize: 18, mr: 1, color: '#64748b' }} />,
                }}
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={<LoginIcon />}
                disabled={isSubmitting}
                sx={{
                  py: 1.1,
                  boxShadow: '0 12px 30px rgba(15, 118, 110, 0.28)',
                  background: 'linear-gradient(90deg, #0f766e 0%, #0e938a 100%)',
                  '&:hover': {
                    background: 'linear-gradient(90deg, #0e6b64 0%, #0d857d 100%)',
                  },
                }}
              >
                {isSubmitting ? 'Giris Yapiliyor...' : 'Giris Yap'}
              </Button>
            </Stack>
          </Container>
        </Paper>
      </Box>
    </ThemeProvider>
  )
}
