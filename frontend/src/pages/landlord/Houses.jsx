import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  Stack,
  Divider,
} from '@mui/material'
import {
  Home,
  Edit,
  Delete,
  PersonAdd,
  PersonRemove,
  FilterList,
  Search,
} from '@mui/icons-material'
import { houseAPI, userAPI } from '../../api/services'
import { useAuthStore } from '../../store/authStore'
import HouseModal from '../../components/HouseModal'
import TenantSettlementModal from '../../components/TenantSettlementModal'

const Houses = () => {
  const [houses, setHouses] = useState([])
  const [filteredHouses, setFilteredHouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [houseModalOpen, setHouseModalOpen] = useState(false)
  const [assignTenantModalOpen, setAssignTenantModalOpen] = useState(false)
  const [settlementModalOpen, setSettlementModalOpen] = useState(false)
  const [selectedHouse, setSelectedHouse] = useState(null)
  const [availableTenants, setAvailableTenants] = useState([])
  const [selectedTenant, setSelectedTenant] = useState('')
  const [customBaseRent, setCustomBaseRent] = useState('')
  const [customMaintenanceCharge, setCustomMaintenanceCharge] = useState('')
  const [customSecurityDeposit, setCustomSecurityDeposit] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [occupancyFilter, setOccupancyFilter] = useState('ALL')
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchHouses()
  }, [])

  useEffect(() => {
    filterHouses()
  }, [houses, searchTerm, statusFilter, occupancyFilter])

  const fetchHouses = async () => {
    try {
      const response = await houseAPI.getByLandlord(user.id)
      setHouses(response.data.data)
    } catch (error) {
      enqueueSnackbar('Failed to fetch houses', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const filterHouses = () => {
    let filtered = [...houses]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (house) =>
          house.houseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          house.houseNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          house.buildingName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((house) => house.status === statusFilter)
    }

    // Occupancy filter
    if (occupancyFilter !== 'ALL') {
      filtered = filtered.filter((house) => house.occupancyStatus === occupancyFilter)
    }

    setFilteredHouses(filtered)
  }

  const handleEditHouse = (house) => {
    setSelectedHouse(house)
    setHouseModalOpen(true)
  }

  const handleHouseModalClose = (shouldRefresh) => {
    setHouseModalOpen(false)
    setSelectedHouse(null)
    if (shouldRefresh) {
      fetchHouses()
    }
  }

  const handleAssignTenant = async (house) => {
    setSelectedHouse(house)
    // Set default values from house
    setCustomBaseRent(house.baseRent || '')
    setCustomMaintenanceCharge(house.maintenanceCharge || '')
    setCustomSecurityDeposit(house.securityDeposit || '')
    try {
      const response = await userAPI.getAvailableTenants()
      setAvailableTenants(response.data.data)
      setAssignTenantModalOpen(true)
    } catch (error) {
      enqueueSnackbar('Failed to fetch available tenants', { variant: 'error' })
    }
  }

  const handleConfirmAssignTenant = async () => {
    if (!selectedTenant) {
      enqueueSnackbar('Please select a tenant', { variant: 'warning' })
      return
    }

    try {
      const payload = {
        houseId: selectedHouse.id,
        tenantId: selectedTenant,
      }
      
      // Add custom values if provided
      if (customBaseRent) {
        payload.baseRent = parseFloat(customBaseRent)
      }
      if (customMaintenanceCharge) {
        payload.maintenanceCharge = parseFloat(customMaintenanceCharge)
      }
      if (customSecurityDeposit) {
        payload.securityDeposit = parseFloat(customSecurityDeposit)
      }

      await houseAPI.assignTenant(payload)
      enqueueSnackbar('Tenant assigned successfully', { variant: 'success' })
      setAssignTenantModalOpen(false)
      setSelectedTenant('')
      setCustomBaseRent('')
      setCustomMaintenanceCharge('')
      setCustomSecurityDeposit('')
      fetchHouses()
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to assign tenant', {
        variant: 'error',
      })
    }
  }

  const handleRemoveTenant = (house) => {
    setSelectedHouse(house)
    setSettlementModalOpen(true)
  }

  const handleSettlementClose = () => {
    setSettlementModalOpen(false)
    setSelectedHouse(null)
  }

  const handleSettlementConfirm = () => {
    fetchHouses()
  }

  const handleDeleteHouse = async (house) => {
    if (window.confirm('Are you sure you want to delete this house?')) {
      try {
        await houseAPI.delete(house.id)
        enqueueSnackbar('House deleted successfully', { variant: 'success' })
        fetchHouses()
      } catch (error) {
        enqueueSnackbar('Failed to delete house', { variant: 'error' })
      }
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'success'
      case 'UNDER_MAINTENANCE':
        return 'warning'
      case 'NOT_AVAILABLE':
        return 'error'
      default:
        return 'default'
    }
  }

  const getOccupancyColor = (status) => {
    switch (status) {
      case 'OCCUPIED':
        return 'error'
      case 'VACANT':
        return 'success'
      default:
        return 'default'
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
        <Typography variant="h4" fontWeight={600}>
          Houses Management
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Total: {houses.length} | Displayed: {filteredHouses.length}
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by house name, number, or building..."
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
                <MenuItem value="AVAILABLE">Available</MenuItem>
                <MenuItem value="UNDER_MAINTENANCE">Under Maintenance</MenuItem>
                <MenuItem value="NOT_AVAILABLE">Not Available</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                select
                label="Occupancy"
                value={occupancyFilter}
                onChange={(e) => setOccupancyFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Occupancy</MenuItem>
                <MenuItem value="OCCUPIED">Occupied</MenuItem>
                <MenuItem value="VACANT">Vacant</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterList />}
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

      {/* Houses List */}
      {filteredHouses.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Home sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No houses found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {searchTerm || statusFilter !== 'ALL' || occupancyFilter !== 'ALL'
                  ? 'Try adjusting your filters'
                  : 'Add houses from building details page'}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredHouses.map((house) => (
            <Grid item xs={12} sm={6} lg={4} key={house.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-4px)',
                    transition: 'all 0.3s',
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {house.houseName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        #{house.houseNumber}
                      </Typography>
                    </Box>
                    <Box display="flex" gap={0.5}>
                      <IconButton size="small" onClick={() => handleEditHouse(house)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteHouse(house)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={1.5}>
                    {/* Building & Floor */}
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Location
                      </Typography>
                      <Typography variant="body2">
                        {house.buildingName} - Floor {house.floorNumber}
                      </Typography>
                    </Box>

                    {/* House Type */}
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Type & Rooms
                      </Typography>
                      <Typography variant="body2">
                        {house.houseType?.replace(/_/g, ' ')} • {house.numberOfRooms} Rooms •{' '}
                        {house.numberOfBathrooms} Bath
                      </Typography>
                    </Box>

                    {/* Rent */}
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Rent & Deposit
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        ₹{(house.baseRent || 0).toLocaleString()} / month
                      </Typography>
                      {house.maintenanceCharge > 0 && (
                        <Typography variant="caption" color="text.secondary">
                          + ₹{house.maintenanceCharge?.toLocaleString()} maintenance
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary" display="block">
                        Deposit: ₹{house.securityDeposit?.toLocaleString()}
                      </Typography>
                    </Box>

                    {/* Tenant Info */}
                    {house.tenantName && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Current Tenant
                        </Typography>
                        <Typography variant="body2">{house.tenantName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {house.tenantPhone}
                        </Typography>
                      </Box>
                    )}

                    {/* Status Chips */}
                    <Box display="flex" gap={1} flexWrap="wrap">
                      <Chip
                        label={house.status?.replace(/_/g, ' ')}
                        color={getStatusColor(house.status)}
                        size="small"
                      />
                      <Chip
                        label={house.occupancyStatus}
                        color={getOccupancyColor(house.occupancyStatus)}
                        size="small"
                      />
                    </Box>
                  </Stack>
                </CardContent>

                {/* Actions */}
                <Box sx={{ p: 2, pt: 0 }}>
                  {house.occupancyStatus === 'VACANT' ? (
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<PersonAdd />}
                      onClick={() => handleAssignTenant(house)}
                    >
                      Assign Tenant
                    </Button>
                  ) : (
                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      startIcon={<PersonRemove />}
                      onClick={() => handleRemoveTenant(house)}
                    >
                      Remove Tenant
                    </Button>
                  )}
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* House Modal */}
      {houseModalOpen && (
        <HouseModal
          house={selectedHouse}
          floorId={selectedHouse?.floorId}
          buildingId={selectedHouse?.buildingId}
          onClose={handleHouseModalClose}
        />
      )}

      {/* Assign Tenant Modal */}
      <Dialog open={assignTenantModalOpen} onClose={() => setAssignTenantModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Assign Tenant to {selectedHouse?.houseName}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              {/* Tenant Selection */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Select Tenant"
                  value={selectedTenant}
                  onChange={(e) => setSelectedTenant(e.target.value)}
                >
                  {availableTenants.length === 0 ? (
                    <MenuItem value="" disabled>
                      No available tenants
                    </MenuItem>
                  ) : (
                    availableTenants.map((tenant) => (
                      <MenuItem key={tenant.id} value={tenant.id}>
                        {tenant.firstName} {tenant.lastName} - {tenant.email}
                      </MenuItem>
                    ))
                  )}
                </TextField>
                {availableTenants.length === 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    All registered tenants are already assigned to houses. Register new tenants from the Tenants page.
                  </Typography>
                )}
              </Grid>

              {/* Divider with Custom Terms */}
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Customize Terms (Optional)
                  </Typography>
                </Divider>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2, textAlign: 'center' }}>
                  Negotiate custom rent, maintenance, and deposit for this tenant
                </Typography>
              </Grid>

              {/* Base Rent */}
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Base Rent (₹/month)"
                  value={customBaseRent}
                  onChange={(e) => setCustomBaseRent(e.target.value)}
                  placeholder={selectedHouse?.baseRent?.toString() || '0'}
                  helperText={`Current: ₹${selectedHouse?.baseRent?.toLocaleString() || 0}`}
                />
              </Grid>

              {/* Maintenance Charge */}
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Maintenance (₹/month)"
                  value={customMaintenanceCharge}
                  onChange={(e) => setCustomMaintenanceCharge(e.target.value)}
                  placeholder={selectedHouse?.maintenanceCharge?.toString() || '0'}
                  helperText={`Current: ₹${selectedHouse?.maintenanceCharge?.toLocaleString() || 0}`}
                />
              </Grid>

              {/* Security Deposit */}
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Security Deposit (₹)"
                  value={customSecurityDeposit}
                  onChange={(e) => setCustomSecurityDeposit(e.target.value)}
                  placeholder={selectedHouse?.securityDeposit?.toString() || '0'}
                  helperText={`Current: ₹${selectedHouse?.securityDeposit?.toLocaleString() || 0}`}
                />
              </Grid>

              {/* Info Note */}
              <Grid item xs={12}>
                <Typography variant="caption" color="info.main" display="block" sx={{ mt: 1 }}>
                  💡 Leave empty to keep current house values. Enter new values to customize for this tenant.
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignTenantModalOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmAssignTenant}
            variant="contained"
            disabled={!selectedTenant}
          >
            Assign Tenant
          </Button>
        </DialogActions>
      </Dialog>

      {/* Tenant Settlement Modal */}
      <TenantSettlementModal
        open={settlementModalOpen}
        house={selectedHouse}
        onClose={handleSettlementClose}
        onConfirm={handleSettlementConfirm}
      />
    </Box>
  )
}

export default Houses
