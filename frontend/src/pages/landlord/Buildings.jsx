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
  CardActions,
  Divider,
} from '@mui/material'
import { Add, Apartment, Visibility, Edit } from '@mui/icons-material'
import { buildingAPI } from '../../api/services'
import { useAuthStore } from '../../store/authStore'
import BuildingModal from '../../components/BuildingModal'

const Buildings = () => {
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedBuilding, setSelectedBuilding] = useState(null)
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchBuildings()
  }, [])

  const fetchBuildings = async () => {
    try {
      const response = await buildingAPI.getByLandlord(user.id)
      setBuildings(response.data.data)
    } catch (error) {
      enqueueSnackbar('Failed to fetch buildings', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddBuilding = () => {
    setSelectedBuilding(null)
    setModalOpen(true)
  }

  const handleEditBuilding = (building, e) => {
    e.stopPropagation()
    setSelectedBuilding(building)
    setModalOpen(true)
  }

  const handleModalClose = (shouldRefresh) => {
    setModalOpen(false)
    setSelectedBuilding(null)
    if (shouldRefresh) {
      fetchBuildings()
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1" fontWeight={600}>
          Buildings
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAddBuilding}
        >
          Add Building
        </Button>
      </Box>

      {buildings.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Apartment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No buildings
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Get started by creating a new building.
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddBuilding}
            >
              New Building
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {buildings.map((building) => (
            <Grid item xs={12} sm={6} md={4} key={building.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Typography variant="h6" component="h2" noWrap sx={{ flex: 1, mr: 1 }}>
                      {building.name}
                    </Typography>
                    <Chip
                      label={building.status}
                      color={building.status === 'ACTIVE' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {building.address}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {building.city}, {building.state}
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Grid container spacing={2} textAlign="center">
                    <Grid item xs={4}>
                      <Typography variant="h6" fontWeight={600}>
                        {building.totalFloors}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Floors
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="h6" fontWeight={600}>
                        {building.totalHouses}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Houses
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="h6" fontWeight={600} color="primary">
                        {building.occupiedHouses}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Occupied
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Visibility />}
                    onClick={() => navigate(`/buildings/${building.id}`)}
                  >
                    View Details
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Edit />}
                    onClick={(e) => handleEditBuilding(building, e)}
                  >
                    Edit
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {modalOpen && (
        <BuildingModal
          building={selectedBuilding}
          onClose={handleModalClose}
        />
      )}
    </Box>
  )
}

export default Buildings

