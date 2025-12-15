import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSnackbar } from 'notistack'
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Link as MuiLink,
  Alert,
} from '@mui/material'
import { authAPI } from '../api/services'
import { useAuthStore } from '../store/authStore'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState(null)
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { enqueueSnackbar } = useSnackbar()

  // Check for auth error from sessionStorage (redirected due to expired token)
  useEffect(() => {
    const storedError = sessionStorage.getItem('authError')
    if (storedError) {
      setAuthError(storedError)
      sessionStorage.removeItem('authError')
      enqueueSnackbar(storedError, { variant: 'warning' })
    }
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await authAPI.login(formData)
      const { token, user } = response.data.data
      
      setAuth(user, token)
      enqueueSnackbar('Login successful!', { variant: 'success' })
      navigate('/dashboard')
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Login failed. Please try again.', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <img 
                src="/logo.png" 
                alt="Rental House Management" 
                style={{ 
                  width: 80, 
                  height: 80, 
                  borderRadius: '12px',
                  objectFit: 'cover',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }} 
              />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom fontWeight={600} color="primary">
              Rental House Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to your account
            </Typography>
          </Box>

          {authError && (
            <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setAuthError(null)}>
              {authError}
            </Alert>
          )}
          
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              autoComplete="email"
            />
            
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              margin="normal"
              autoComplete="current-password"
            />
            
            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 3, mb: 2 }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Don't have an account?{' '}
                <MuiLink component={Link} to="/register" underline="hover">
                  Register here
                </MuiLink>
              </Typography>
            </Box>
          </form>
        </Paper>
      </Container>
    </Box>
  )
}

export default Login

