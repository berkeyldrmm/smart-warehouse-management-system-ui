import { Button, Container, Paper, Stack, Typography } from '@mui/material'
import { useAuth } from '../auth/AuthContext'

export const AdminPage = () => {
  const { session, logout } = useAuth()

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, border: '1px solid #d8d3c7' }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={700}>
            Admin Paneli Hazirlik Ekrani
          </Typography>
          <Typography color="text.secondary">
            Admin sayfasi akislarini daha sonra birlikte tamamlayacagiz.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Aktif kullanici id: {session?.userId}
          </Typography>
          <Button variant="outlined" onClick={logout} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Cikis Yap
          </Button>
        </Stack>
      </Paper>
    </Container>
  )
}
