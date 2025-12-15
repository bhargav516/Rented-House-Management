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
  Avatar,
  Paper,
  CardActionArea,
} from '@mui/material'
import {
  Apartment,
  Home,
  CheckCircle,
  HourglassEmpty,
  Add,
} from '@mui/icons-material'
import { buildingAPI, houseAPI } from '../../api/services'
import { useAuthStore } from '../../store/authStore'
import MonthlyRentGraph from '../../components/MonthlyRentGraph'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBuildings: 0,
    totalHouses: 0,
    occupiedHouses: 0,
    vacantHouses: 0,
  })
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [buildingsRes, housesRes] = await Promise.all([
        buildingAPI.getByLandlord(user.id),
        houseAPI.getByLandlord(user.id),
      ])

      const buildingsData = buildingsRes.data.data
      const housesData = housesRes.data.data

      setBuildings(buildingsData)
      setStats({
        totalBuildings: buildingsData.length,
        totalHouses: housesData.length,
        occupiedHouses: housesData.filter(h => h.occupancyStatus === 'OCCUPIED').length,
        vacantHouses: housesData.filter(h => h.occupancyStatus === 'VACANT').length,
      })
    } catch (error) {
      enqueueSnackbar('Failed to fetch dashboard data', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { name: 'Total Buildings', value: stats.totalBuildings, icon: Apartment, color: '#2196f3' },
    { name: 'Total Houses', value: stats.totalHouses, icon: Home, color: '#4caf50' },
    { name: 'Occupied', value: stats.occupiedHouses, icon: CheckCircle, color: '#ff9800' },
    { name: 'Vacant', value: stats.vacantHouses, icon: HourglassEmpty, color: '#9c27b0' },
  ]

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
          Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/buildings')}
        >
          Add Building
        </Button>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} mb={4}>
        {statCards.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.name}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <Avatar sx={{ bgcolor: stat.color, mr: 2 }}>
                    <stat.icon />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {stat.name}
                    </Typography>
                    <Typography variant="h4" fontWeight={600}>
                      {stat.value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Monthly Rent Trends Graph */}
      <Box mb={4}>
        <MonthlyRentGraph />
      </Box>

      {/* Recent Buildings */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight={600}>
              Your Buildings
            </Typography>
            <Button
              size="small"
              onClick={() => navigate('/buildings')}
              sx={{ textTransform: 'none' }}
            >
              View all
            </Button>
          </Box>

          {buildings.length === 0 ? (
            <Box textAlign="center" py={6}>
              <Apartment sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No buildings
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Get started by creating a new building.
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/buildings')}
              >
                New Building
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {buildings.slice(0, 6).map((building) => (
                <Grid item xs={12} sm={6} md={4} key={building.id}>
                  <Card variant="outlined">
                    <CardActionArea onClick={() => navigate(`/buildings/${building.id}`)}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom noWrap>
                          {building.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap mb={2}>
                          {building.address}
                        </Typography>
                        <Box display="flex" justifyContent="space-between" mt={2}>
                          <Typography variant="body2">
                            {building.totalFloors} Floors
                          </Typography>
                          <Typography variant="body2" color="primary" fontWeight={600}>
                            {building.occupiedHouses}/{building.totalHouses} Occupied
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}

export default Dashboard

