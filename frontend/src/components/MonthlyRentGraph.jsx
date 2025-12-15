import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  MenuItem,
  TextField,
  Grid,
} from '@mui/material'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { rentAPI, buildingAPI, floorAPI } from '../api/services'
import { useSnackbar } from 'notistack'

const MonthlyRentGraph = () => {
  const { enqueueSnackbar } = useSnackbar()
  
  const [loading, setLoading] = useState(true)
  const [statisticsData, setStatisticsData] = useState([])
  const [buildings, setBuildings] = useState([])
  const [floors, setFloors] = useState([])
  
  // Filters
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [selectedFloor, setSelectedFloor] = useState('')
  const [numberOfMonths, setNumberOfMonths] = useState(12)
  
  useEffect(() => {
    fetchBuildings()
  }, [])
  
  useEffect(() => {
    fetchStatistics()
  }, [selectedBuilding, selectedFloor, numberOfMonths])
  
  useEffect(() => {
    if (selectedBuilding) {
      fetchFloors(selectedBuilding)
    } else {
      setFloors([])
      setSelectedFloor('')
    }
  }, [selectedBuilding])
  
  const fetchBuildings = async () => {
    try {
      const response = await buildingAPI.getByLandlord()
      setBuildings(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch buildings:', error)
    }
  }
  
  const fetchFloors = async (buildingId) => {
    try {
      const response = await floorAPI.getByBuilding(buildingId)
      setFloors(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch floors:', error)
    }
  }
  
  const fetchStatistics = async () => {
    try {
      setLoading(true)
      console.log('Fetching statistics with filters:', {
        building: selectedBuilding,
        floor: selectedFloor,
        months: numberOfMonths
      })
      const response = await rentAPI.getMonthlyStatistics(
        selectedBuilding || undefined,
        selectedFloor || undefined,
        numberOfMonths
      )
      console.log('Statistics response:', response.data)
      setStatisticsData(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch statistics:', error)
      enqueueSnackbar('Failed to fetch rent statistics', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  
  const handleBuildingChange = (e) => {
    setSelectedBuilding(e.target.value)
    setSelectedFloor('') // Reset floor when building changes
  }
  
  const handleFloorChange = (e) => {
    setSelectedFloor(e.target.value)
  }
  
  const formatCurrency = (value) => {
    return `₹${(value / 1000).toFixed(0)}k`
  }
  
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <Box
          sx={{
            bgcolor: 'background.paper',
            p: 2,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: 2,
          }}
        >
          <Typography variant="subtitle2" gutterBottom>
            {data.monthName}
          </Typography>
          <Typography variant="body2" color="primary.main">
            Expected: ₹{data.expectedAmount?.toLocaleString() || 0}
          </Typography>
          <Typography variant="body2" color="success.main">
            Received: ₹{data.receivedAmount?.toLocaleString() || 0}
          </Typography>
          <Typography variant="body2" color="error.main">
            Arrears: ₹{data.arrearsAmount?.toLocaleString() || 0}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Collection Rate: {data.collectionRate?.toFixed(1)}%
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Occupied Houses: {data.occupiedHouses}
          </Typography>
        </Box>
      )
    }
    return null
  }
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Monthly Rent Collection Trends
        </Typography>
        
        {/* Filters */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              size="small"
              label="Building"
              value={selectedBuilding}
              onChange={handleBuildingChange}
            >
              <MenuItem value="">All Buildings</MenuItem>
              {buildings.map((building) => (
                <MenuItem key={building.id} value={building.id}>
                  {building.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              size="small"
              label="Floor"
              value={selectedFloor}
              onChange={handleFloorChange}
              disabled={!selectedBuilding}
            >
              <MenuItem value="">All Floors</MenuItem>
              {floors.map((floor) => (
                <MenuItem key={floor.id} value={floor.id}>
                  Floor {floor.floorNumber}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              size="small"
              label="Time Period"
              value={numberOfMonths}
              onChange={(e) => setNumberOfMonths(e.target.value)}
            >
              <MenuItem value={6}>Last 6 Months</MenuItem>
              <MenuItem value={12}>Last 12 Months</MenuItem>
              <MenuItem value={24}>Last 24 Months</MenuItem>
            </TextField>
          </Grid>
        </Grid>
        
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height={350}>
            <CircularProgress />
          </Box>
        ) : statisticsData.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" height={350}>
            <Typography color="text.secondary">
              No rent data available for the selected period
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={statisticsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="monthName" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tickFormatter={formatCurrency}
                tick={{ fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="expectedAmount"
                name="Expected Rent"
                stroke="#1976d2"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="receivedAmount"
                name="Received"
                stroke="#2e7d32"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="arrearsAmount"
                name="Arrears"
                stroke="#d32f2f"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
        
        {!loading && statisticsData.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Total Expected
              </Typography>
              <Typography variant="h6" color="primary.main">
                ₹{statisticsData.reduce((sum, item) => sum + (item.expectedAmount || 0), 0).toLocaleString()}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Total Received
              </Typography>
              <Typography variant="h6" color="success.main">
                ₹{statisticsData.reduce((sum, item) => sum + (item.receivedAmount || 0), 0).toLocaleString()}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Total Arrears
              </Typography>
              <Typography variant="h6" color="error.main">
                ₹{statisticsData.reduce((sum, item) => sum + (item.arrearsAmount || 0), 0).toLocaleString()}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Avg Collection Rate
              </Typography>
              <Typography variant="h6">
                {(statisticsData.reduce((sum, item) => sum + (item.collectionRate || 0), 0) / statisticsData.length).toFixed(1)}%
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default MonthlyRentGraph

