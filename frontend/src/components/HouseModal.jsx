import { useState, useEffect } from 'react'
import { useSnackbar } from 'notistack'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  MenuItem,
} from '@mui/material'
import { houseAPI, floorAPI } from '../api/services'

const HouseModal = ({ house, floorId, buildingId, onClose }) => {
  const [formData, setFormData] = useState({
    houseNumber: '',
    houseName: '',
    houseType: 'TWO_BHK',
    numberOfRooms: '',
    numberOfBathrooms: '',
    areaInSqFt: '',
    securityDeposit: '',
    amenities: '',
    description: '',
    electricityAccountId: '',
    baseRent: '',
    maintenanceCharge: '',
    floorId: floorId || '',
    status: 'AVAILABLE',
  })
  const [loading, setLoading] = useState(false)
  const [floors, setFloors] = useState([])
  const [loadingFloors, setLoadingFloors] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  const houseTypes = [
    { value: 'STUDIO', label: 'Studio' },
    { value: 'ONE_BHK', label: '1 BHK' },
    { value: 'TWO_BHK', label: '2 BHK' },
    { value: 'THREE_BHK', label: '3 BHK' },
    { value: 'FOUR_BHK', label: '4 BHK' },
    { value: 'VILLA', label: 'Villa' },
    { value: 'PENTHOUSE', label: 'Penthouse' },
  ]

  // Fetch floors when modal opens
  useEffect(() => {
    const fetchFloors = async () => {
      if (buildingId) {
        setLoadingFloors(true)
        try {
          const response = await floorAPI.getByBuilding(buildingId)
          setFloors(response.data.data)
        } catch (error) {
          enqueueSnackbar('Failed to fetch floors', { variant: 'error' })
        } finally {
          setLoadingFloors(false)
        }
      }
    }
    fetchFloors()
  }, [buildingId, enqueueSnackbar])

  useEffect(() => {
    if (house) {
      setFormData({
        houseNumber: house.houseNumber || '',
        houseName: house.houseName || '',
        houseType: house.houseType || 'TWO_BHK',
        numberOfRooms: house.numberOfRooms || '',
        numberOfBathrooms: house.numberOfBathrooms || '',
        areaInSqFt: house.areaInSqFt || '',
        securityDeposit: house.securityDeposit || '',
        amenities: house.amenities || '',
        description: house.description || '',
        electricityAccountId: house.electricityAccountId || '',
        baseRent: house.baseRent || '',
        maintenanceCharge: house.maintenanceCharge || '',
        floorId: house.floorId || floorId || '',
        status: house.status || 'AVAILABLE',
      })
    } else if (floorId) {
      setFormData(prev => ({ ...prev, floorId }))
    }
  }, [house, floorId])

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
      if (house) {
        await houseAPI.update(house.id, formData)
        enqueueSnackbar('House updated successfully', { variant: 'success' })
      } else {
        await houseAPI.create(formData)
        enqueueSnackbar('House created successfully', { variant: 'success' })
      }
      onClose(true)
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Operation failed', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onClose={() => onClose(false)} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {house ? 'Edit House/Room' : 'Add New House/Room'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {/* Floor Selection - MUST be first and prominent */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Floor"
                name="floorId"
                select
                required
                value={formData.floorId}
                onChange={handleChange}
                disabled={loadingFloors || floors.length === 0}
                helperText={
                  loadingFloors 
                    ? 'Loading floors...' 
                    : floors.length === 0 
                      ? 'No floors available. Please add a floor first.' 
                      : 'Select the floor for this house'
                }
              >
                {floors.map((floor) => (
                  <MenuItem key={floor.id} value={floor.id}>
                    {floor.floorName} - Floor {floor.floorNumber}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="House Number"
                name="houseNumber"
                required
                value={formData.houseNumber}
                onChange={handleChange}
                placeholder="e.g., 101, A-201"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="House Name"
                name="houseName"
                required
                value={formData.houseName}
                onChange={handleChange}
                placeholder="e.g., 2 BHK Premium"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="House Type"
                name="houseType"
                select
                required
                value={formData.houseType}
                onChange={handleChange}
              >
                {houseTypes.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Number of Rooms"
                name="numberOfRooms"
                type="number"
                required
                value={formData.numberOfRooms}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Number of Bathrooms"
                name="numberOfBathrooms"
                type="number"
                value={formData.numberOfBathrooms}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Area (sq ft)"
                name="areaInSqFt"
                type="number"
                value={formData.areaInSqFt}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Security Deposit (₹)"
                name="securityDeposit"
                type="number"
                value={formData.securityDeposit}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amenities"
                name="amenities"
                value={formData.amenities}
                onChange={handleChange}
                placeholder="e.g., AC, Parking, Gym, Swimming Pool"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Electricity Account ID / BESCOM ID"
                name="electricityAccountId"
                value={formData.electricityAccountId}
                onChange={handleChange}
                placeholder="e.g., 123456789012"
                helperText="Electricity/BESCOM account number for utility bills"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Base Rent (₹/month)"
                name="baseRent"
                type="number"
                value={formData.baseRent}
                onChange={handleChange}
                placeholder="e.g., 10000"
                helperText="Monthly base rent for rent calculations"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Maintenance Charge (₹/month)"
                name="maintenanceCharge"
                type="number"
                value={formData.maintenanceCharge}
                onChange={handleChange}
                placeholder="e.g., 1000"
                helperText="Monthly maintenance charge"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Status"
                name="status"
                select
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="AVAILABLE">Available</MenuItem>
                <MenuItem value="UNDER_MAINTENANCE">Under Maintenance</MenuItem>
                <MenuItem value="NOT_AVAILABLE">Not Available</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                multiline
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Additional details about the house"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => onClose(false)}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : (house ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default HouseModal

