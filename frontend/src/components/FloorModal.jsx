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
} from '@mui/material'
import { floorAPI } from '../api/services'

const FloorModal = ({ floor, buildingId, onClose }) => {
  const [formData, setFormData] = useState({
    floorNumber: '',
    floorName: '',
    description: '',
    buildingId: buildingId || '',
  })
  const [loading, setLoading] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    if (floor) {
      setFormData({
        floorNumber: floor.floorNumber || '',
        floorName: floor.floorName || '',
        description: floor.description || '',
        buildingId: floor.buildingId || buildingId || '',
      })
    } else if (buildingId) {
      setFormData(prev => ({ ...prev, buildingId }))
    }
  }, [floor, buildingId])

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
      if (floor) {
        await floorAPI.update(floor.id, formData)
        enqueueSnackbar('Floor updated successfully', { variant: 'success' })
      } else {
        await floorAPI.create(formData)
        enqueueSnackbar('Floor created successfully', { variant: 'success' })
      }
      onClose(true)
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Operation failed', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onClose={() => onClose(false)} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {floor ? 'Edit Floor' : 'Add New Floor'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Floor Number"
                name="floorNumber"
                type="number"
                required
                value={formData.floorNumber}
                onChange={handleChange}
                helperText="e.g., 0 for Ground Floor, 1 for First Floor"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Floor Name (Optional)"
                name="floorName"
                value={formData.floorName}
                onChange={handleChange}
                placeholder="e.g., Ground Floor, First Floor"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description (Optional)"
                name="description"
                multiline
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Any additional details about this floor"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => onClose(false)}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : (floor ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default FloorModal

