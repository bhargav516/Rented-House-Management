import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material'
import { ArrowBack, Edit, Add, Delete } from '@mui/icons-material'
import { buildingAPI, floorAPI, houseAPI } from '../../api/services'
import BuildingModal from '../../components/BuildingModal'
import FloorModal from '../../components/FloorModal'
import HouseModal from '../../components/HouseModal'

const BuildingDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()
  const [building, setBuilding] = useState(null)
  const [floors, setFloors] = useState([])
  const [houses, setHouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [buildingModalOpen, setBuildingModalOpen] = useState(false)
  const [floorModalOpen, setFloorModalOpen] = useState(false)
  const [houseModalOpen, setHouseModalOpen] = useState(false)
  const [selectedFloor, setSelectedFloor] = useState(null)
  const [selectedHouse, setSelectedHouse] = useState(null)

  useEffect(() => {
    fetchBuildingDetails()
  }, [id])

  const fetchBuildingDetails = async () => {
    try {
      const [buildingRes, floorsRes, housesRes] = await Promise.all([
        buildingAPI.getById(id),
        floorAPI.getByBuilding(id),
        houseAPI.getByBuilding(id),
      ])
      
      setBuilding(buildingRes.data.data)
      setFloors(floorsRes.data.data)
      setHouses(housesRes.data.data)
    } catch (error) {
      enqueueSnackbar('Failed to fetch building details', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleEditBuilding = () => {
    setBuildingModalOpen(true)
  }

  const handleBuildingModalClose = (shouldRefresh) => {
    setBuildingModalOpen(false)
    if (shouldRefresh) {
      fetchBuildingDetails()
    }
  }

  const handleAddFloor = () => {
    setSelectedFloor(null)
    setFloorModalOpen(true)
  }

  const handleEditFloor = (floor) => {
    setSelectedFloor(floor)
    setFloorModalOpen(true)
  }

  const handleFloorModalClose = (shouldRefresh) => {
    setFloorModalOpen(false)
    setSelectedFloor(null)
    if (shouldRefresh) {
      fetchBuildingDetails()
    }
  }

  const handleAddHouse = () => {
    setSelectedHouse(null)
    setHouseModalOpen(true)
  }

  const handleEditHouse = (house) => {
    setSelectedHouse(house)
    setHouseModalOpen(true)
  }

  const handleHouseModalClose = (shouldRefresh) => {
    setHouseModalOpen(false)
    setSelectedHouse(null)
    if (shouldRefresh) {
      fetchBuildingDetails()
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  if (!building) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6">Building not found</Typography>
        <Button onClick={() => navigate('/buildings')} sx={{ mt: 2 }}>
          Back to Buildings
        </Button>
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/buildings')}>
          Back
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
            <Box>
              <Typography variant="h4" fontWeight={600} gutterBottom>
                {building.name}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {building.address}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {building.city}, {building.state} - {building.pincode}
              </Typography>
            </Box>
            <Box display="flex" gap={1}>
              <Chip
                label={building.status}
                color={building.status === 'ACTIVE' ? 'success' : 'default'}
              />
              <Button variant="outlined" startIcon={<Edit />} onClick={handleEditBuilding}>
                Edit
              </Button>
            </Box>
          </Box>

          {building.description && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                {building.description}
              </Typography>
            </>
          )}

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3} textAlign="center">
            <Grid item xs={6} sm={3}>
              <Typography variant="h4" fontWeight={600}>
                {building.totalFloors}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Floors
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h4" fontWeight={600}>
                {building.totalHouses}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Houses
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h4" fontWeight={600} color="success.main">
                {building.occupiedHouses}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Occupied
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h4" fontWeight={600} color="warning.main">
                {building.vacantHouses}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Vacant
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Floors
                </Typography>
                <Button size="small" startIcon={<Add />} onClick={handleAddFloor}>
                  Add Floor
                </Button>
              </Box>
              {floors.length === 0 ? (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
                  No floors added yet
                </Typography>
              ) : (
                <List>
                  {floors.map((floor) => (
                    <ListItem 
                      key={floor.id} 
                      divider
                      secondaryAction={
                        <IconButton edge="end" onClick={() => handleEditFloor(floor)}>
                          <Edit />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={`Floor ${floor.floorNumber}${floor.floorName ? ` - ${floor.floorName}` : ''}`}
                        secondary={`${floor.totalHouses} houses (${floor.occupiedHouses} occupied)`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Recent Houses
                </Typography>
                <Button size="small" startIcon={<Add />} onClick={handleAddHouse}>
                  Add House
                </Button>
              </Box>
              {houses.length === 0 ? (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
                  No houses added yet
                </Typography>
              ) : (
                <List>
                  {houses.slice(0, 5).map((house) => (
                    <ListItem 
                      key={house.id} 
                      divider
                      secondaryAction={
                        <IconButton edge="end" onClick={() => handleEditHouse(house)}>
                          <Edit />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={`${house.houseNumber} - ${house.houseName}`}
                        secondary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip
                              label={house.occupancyStatus}
                              size="small"
                              color={house.occupancyStatus === 'OCCUPIED' ? 'success' : 'default'}
                            />
                            <Typography variant="caption">
                              ₹{(house.baseRent || 0).toLocaleString()}/month
                              {house.maintenanceCharge > 0 && ` + ₹${house.maintenanceCharge.toLocaleString()}`}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Building Modal */}
      {buildingModalOpen && (
        <BuildingModal
          building={building}
          onClose={handleBuildingModalClose}
        />
      )}

      {/* Floor Modal */}
      {floorModalOpen && (
        <FloorModal
          floor={selectedFloor}
          buildingId={id}
          onClose={handleFloorModalClose}
        />
      )}

      {/* House Modal */}
      {houseModalOpen && (
        <HouseModal
          house={selectedHouse}
          floorId={selectedFloor?.id}
          buildingId={id}
          onClose={handleHouseModalClose}
        />
      )}
    </Box>
  )
}

export default BuildingDetails

