import { useState } from 'react'
import { useSnackbar } from 'notistack'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Divider,
  Typography,
} from '@mui/material'
import { authAPI, documentAPI } from '../api/services'
import DocumentUpload from './DocumentUpload'

const TenantRegistrationModal = ({ open, onClose }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    role: 'TENANT',
    aadharNumber: '',
  })
  const [aadharFile, setAadharFile] = useState(null)
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [loading, setLoading] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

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
      // First, register the tenant
      const response = await authAPI.register(formData)
      const userId = response.data.data.user.id

      // Then upload documents if provided
      const uploadPromises = []

      if (aadharFile) {
        const aadharFormData = new FormData()
        aadharFormData.append('file', aadharFile)
        aadharFormData.append('userId', userId)
        aadharFormData.append('documentType', 'AADHAR_CARD')
        uploadPromises.push(documentAPI.uploadTenantDocument(aadharFormData))
      }

      if (profilePhoto) {
        const photoFormData = new FormData()
        photoFormData.append('file', profilePhoto)
        photoFormData.append('userId', userId)
        photoFormData.append('documentType', 'PROFILE_PHOTO')
        uploadPromises.push(documentAPI.uploadTenantDocument(photoFormData))
      }

      if (uploadPromises.length > 0) {
        await Promise.all(uploadPromises)
      }

      enqueueSnackbar('Tenant registered successfully with documents!', { variant: 'success' })
      onClose(true) // Pass true to indicate success and refresh the list
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phoneNumber: '',
        role: 'TENANT',
        aadharNumber: '',
      })
      setAadharFile(null)
      setProfilePhoto(null)
    } catch (error) {
      enqueueSnackbar(
        error.response?.data?.message || 'Registration failed. Please try again.',
        { variant: 'error' }
      )
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onClose(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Register New Tenant</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                name="firstName"
                required
                value={formData.firstName}
                onChange={handleChange}
                autoFocus
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                name="lastName"
                required
                value={formData.lastName}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                name="phoneNumber"
                type="tel"
                required
                value={formData.phoneNumber}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Aadhar Number"
                name="aadharNumber"
                value={formData.aadharNumber}
                onChange={handleChange}
                placeholder="Optional"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                helperText="Default password for the tenant"
              />
            </Grid>

            {/* Document Upload Section */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, mb: 2 }}>
                Documents (Optional)
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <DocumentUpload
                label="Aadhar Card"
                value={aadharFile}
                onChange={setAadharFile}
                accept="image/*,application/pdf"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <DocumentUpload
                label="Profile Photo"
                value={profilePhoto}
                onChange={setProfilePhoto}
                accept="image/*"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Registering...' : 'Register Tenant'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default TenantRegistrationModal

