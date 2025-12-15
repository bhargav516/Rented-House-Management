import { useEffect, useState } from 'react'
import { useSnackbar } from 'notistack'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Chip,
  TextField,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Stack,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'
import {
  Person,
  Home,
  Email,
  Phone,
  Badge,
  ToggleOn,
  ToggleOff,
  Search,
  Add,
  Close,
} from '@mui/icons-material'
import { userAPI, documentAPI } from '../../api/services'
import { useAuthStore } from '../../store/authStore'
import TenantRegistrationModal from '../../components/TenantRegistrationModal'

const Tenants = () => {
  const [tenants, setTenants] = useState([])
  const [filteredTenants, setFilteredTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [occupancyFilter, setOccupancyFilter] = useState('ALL')
  const [selectedTenant, setSelectedTenant] = useState(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false)
  const [documentViewerOpen, setDocumentViewerOpen] = useState(false)
  const [currentDocument, setCurrentDocument] = useState(null)
  const { user } = useAuthStore()
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchTenants()
  }, [])

  useEffect(() => {
    filterTenants()
  }, [tenants, searchTerm, statusFilter, occupancyFilter])

  const fetchTenants = async () => {
    try {
      console.log('🔍 Fetching tenants...')
      const response = await userAPI.getAllTenants()
      console.log('✅ Tenants response:', response.data)
      console.log('📊 Number of tenants:', response.data.data?.length || 0)
      setTenants(response.data.data)
    } catch (error) {
      console.error('❌ Failed to fetch tenants:', error)
      console.error('Error details:', error.response?.data || error.message)
      enqueueSnackbar('Failed to fetch tenants', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const filterTenants = () => {
    let filtered = [...tenants]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (tenant) =>
          `${tenant.firstName} ${tenant.lastName}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          tenant.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tenant.phoneNumber?.includes(searchTerm)
      )
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((tenant) => tenant.status === statusFilter)
    }

    // Occupancy filter
    if (occupancyFilter !== 'ALL') {
      if (occupancyFilter === 'ASSIGNED') {
        filtered = filtered.filter((tenant) => tenant.currentHouseId)
      } else {
        filtered = filtered.filter((tenant) => !tenant.currentHouseId)
      }
    }

    setFilteredTenants(filtered)
  }

  const handleViewDetails = (tenant) => {
    setSelectedTenant(tenant)
    setDetailsModalOpen(true)
  }

  const handleUpdateStatus = async (tenantId, newStatus) => {
    try {
      await userAPI.updateStatus(tenantId, newStatus)
      enqueueSnackbar('Tenant status updated successfully', { variant: 'success' })
      fetchTenants()
    } catch (error) {
      enqueueSnackbar('Failed to update status', { variant: 'error' })
    }
  }

  const handleRegisterNewTenant = () => {
    setRegistrationModalOpen(true)
  }

  const handleRegistrationModalClose = (shouldRefresh) => {
    setRegistrationModalOpen(false)
    if (shouldRefresh) {
      fetchTenants()
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'success'
      case 'INACTIVE':
        return 'error'
      case 'PENDING':
        return 'warning'
      default:
        return 'default'
    }
  }

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase()
  }

  const handleViewDocument = async (userId, documentType) => {
    try {
      const response = await documentAPI.downloadDocument(userId, documentType)
      const blob = new Blob([response.data], { type: 'image/jpeg' })
      const imageUrl = URL.createObjectURL(blob)
      setCurrentDocument(imageUrl)
      setDocumentViewerOpen(true)
    } catch (error) {
      enqueueSnackbar('Failed to load document', { variant: 'error' })
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Tenants Management
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Total: {tenants.length} | Displayed: {filteredTenants.length}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleRegisterNewTenant}>
          Register New Tenant
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                size="small"
                select
                label="Assignment"
                value={occupancyFilter}
                onChange={(e) => setOccupancyFilter(e.target.value)}
              >
                <MenuItem value="ALL">All</MenuItem>
                <MenuItem value="ASSIGNED">Assigned</MenuItem>
                <MenuItem value="UNASSIGNED">Unassigned</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setSearchTerm('')
                  setStatusFilter('ALL')
                  setOccupancyFilter('ALL')
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tenants Table */}
      {filteredTenants.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Person sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No tenants found
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {searchTerm || statusFilter !== 'ALL' || occupancyFilter !== 'ALL'
                  ? 'Try adjusting your filters'
                  : 'Register your first tenant to get started'}
              </Typography>
              {!searchTerm && statusFilter === 'ALL' && occupancyFilter === 'ALL' && (
                <Button variant="contained" startIcon={<Add />} onClick={handleRegisterNewTenant}>
                  Register New Tenant
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'grey.50' }}>
                <TableCell>Tenant</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Aadhar</TableCell>
                <TableCell>Current House</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTenants.map((tenant) => (
                <TableRow
                  key={tenant.id}
                  sx={{ '&:hover': { backgroundColor: 'grey.50' } }}
                >
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {getInitials(tenant.firstName, tenant.lastName)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {tenant.firstName} {tenant.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {tenant.id}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                        <Email fontSize="small" color="action" />
                        <Typography variant="body2">{tenant.email}</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Phone fontSize="small" color="action" />
                        <Typography variant="body2">{tenant.phoneNumber}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Badge fontSize="small" color="action" />
                      <Typography variant="body2">
                        {tenant.aadharNumber || 'Not provided'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {tenant.currentHouseId ? (
                      <Box>
                        <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                          <Home fontSize="small" color="action" />
                          <Typography variant="body2" fontWeight={600}>
                            {tenant.currentHouseName}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {tenant.currentBuildingName}
                        </Typography>
                      </Box>
                    ) : (
                      <Chip label="Unassigned" size="small" color="default" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tenant.status}
                      color={getStatusColor(tenant.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" justifyContent="center" gap={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleViewDetails(tenant)}
                      >
                        Details
                      </Button>
                      {tenant.status === 'ACTIVE' ? (
                        <IconButton
                          size="small"
                          color="error"
                          title="Deactivate"
                          onClick={() => handleUpdateStatus(tenant.id, 'INACTIVE')}
                        >
                          <ToggleOff />
                        </IconButton>
                      ) : (
                        <IconButton
                          size="small"
                          color="success"
                          title="Activate"
                          onClick={() => handleUpdateStatus(tenant.id, 'ACTIVE')}
                        >
                          <ToggleOn />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tenant Details Modal */}
      <Dialog
        open={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedTenant && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  {getInitials(selectedTenant.firstName, selectedTenant.lastName)}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedTenant.firstName} {selectedTenant.lastName}
                  </Typography>
                  <Chip
                    label={selectedTenant.status}
                    color={getStatusColor(selectedTenant.status)}
                    size="small"
                  />
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                {/* Contact Information */}
                <Box>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Contact Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body2">{selectedTenant.email}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Phone Number
                      </Typography>
                      <Typography variant="body2">{selectedTenant.phoneNumber}</Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                {/* Identity Information */}
                <Box>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Identity Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Aadhar Number
                      </Typography>
                      <Typography variant="body2">
                        {selectedTenant.aadharNumber || 'Not provided'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Aadhar Document
                      </Typography>
                      <Typography variant="body2">
                        {selectedTenant.aadharDocumentPath ? (
                          <Button 
                            size="small" 
                            variant="outlined"
                            onClick={() => handleViewDocument(selectedTenant.id, 'AADHAR_CARD')}
                          >
                            View Document
                          </Button>
                        ) : (
                          'Not uploaded'
                        )}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Profile Photo
                      </Typography>
                      <Typography variant="body2">
                        {selectedTenant.profileImagePath ? (
                          <Button 
                            size="small" 
                            variant="outlined"
                            onClick={() => handleViewDocument(selectedTenant.id, 'PROFILE_PHOTO')}
                          >
                            View Photo
                          </Button>
                        ) : (
                          'Not uploaded'
                        )}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                {/* Current Assignment */}
                <Box>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Current Assignment
                  </Typography>
                  {selectedTenant.currentHouseId ? (
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="body2" fontWeight={600} gutterBottom>
                          {selectedTenant.currentHouseName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {selectedTenant.currentBuildingName}
                        </Typography>
                      </CardContent>
                    </Card>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Not assigned to any house
                    </Typography>
                  )}
                </Box>

                <Divider />

                {/* Account Information */}
                <Box>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Account Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Role
                      </Typography>
                      <Typography variant="body2">{selectedTenant.role}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">
                        Registration Date
                      </Typography>
                      <Typography variant="body2">
                        {new Date(selectedTenant.createdAt).toLocaleDateString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailsModalOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Tenant Registration Modal */}
      <TenantRegistrationModal
        open={registrationModalOpen}
        onClose={handleRegistrationModalClose}
      />

      {/* Document Viewer Modal */}
      <Dialog
        open={documentViewerOpen}
        onClose={() => setDocumentViewerOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Document</Typography>
            <IconButton onClick={() => setDocumentViewerOpen(false)} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {currentDocument && (
            <Box
              component="img"
              src={currentDocument}
              alt="Document"
              sx={{
                width: '100%',
                height: 'auto',
                maxHeight: '70vh',
                objectFit: 'contain',
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  )
}

export default Tenants
