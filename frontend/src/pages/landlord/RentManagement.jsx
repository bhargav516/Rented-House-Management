import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Collapse,
  Stack,
} from '@mui/material'
import {
  Add as AddIcon,
  Payment as PaymentIcon,
  Refresh as RefreshIcon,
  KeyboardArrowDown as ExpandMoreIcon,
  KeyboardArrowUp as ExpandLessIcon,
  Receipt as ReceiptIcon,
  CalendarMonth as CalendarIcon,
} from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { rentAPI } from '../../api/services'

const RentManagement = () => {
  const { enqueueSnackbar } = useSnackbar()
  
  const [rents, setRents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  
  // Dialog states
  const [generateModalOpen, setGenerateModalOpen] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [selectedRent, setSelectedRent] = useState(null)
  
  // Expanded rows for transactions
  const [expandedRows, setExpandedRows] = useState(new Set())
  
  // Summary stats
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
  })
  
  useEffect(() => {
    fetchRents()
  }, [selectedMonth, selectedYear])
  
  const fetchRents = async () => {
    try {
      setLoading(true)
      const response = await rentAPI.getRentsByMonth(selectedYear, selectedMonth)
      const rentData = response.data.data || []
      setRents(rentData)
      
      // Calculate stats
      const stats = rentData.reduce((acc, rent) => {
        acc.total += parseFloat(rent.totalAmount)
        acc.paid += parseFloat(rent.paidAmount)
        acc.pending += rent.status === 'PENDING' || rent.status === 'PARTIAL_PAID' ? parseFloat(rent.balance) : 0
        acc.overdue += rent.status === 'OVERDUE' ? parseFloat(rent.balance) : 0
        return acc
      }, { total: 0, paid: 0, pending: 0, overdue: 0 })
      
      setStats(stats)
    } catch (error) {
      console.error('Failed to fetch rents:', error)
      enqueueSnackbar('Failed to fetch rent records', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  
  const handleGenerateRent = async (formData) => {
    try {
      const response = await rentAPI.generateRent(formData)
      enqueueSnackbar(`Rent generated for ${response.data.data.length} houses`, { variant: 'success' })
      setGenerateModalOpen(false)
      fetchRents()
    } catch (error) {
      console.error('Failed to generate rent:', error)
      enqueueSnackbar(error.response?.data?.message || 'Failed to generate rent', { variant: 'error' })
    }
  }
  
  const handleRecordPayment = async (formData) => {
    try {
      await rentAPI.recordPayment(formData)
      enqueueSnackbar('Payment recorded successfully', { variant: 'success' })
      setPaymentModalOpen(false)
      setSelectedRent(null)
      fetchRents()
    } catch (error) {
      console.error('Failed to record payment:', error)
      enqueueSnackbar(error.response?.data?.message || 'Failed to record payment', { variant: 'error' })
    }
  }
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'PAID':
        return 'success'
      case 'PARTIAL_PAID':
        return 'warning'
      case 'OVERDUE':
        return 'error'
      case 'PENDING':
      default:
        return 'default'
    }
  }
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0)
  }
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }
  
  const getMonthName = (month) => {
    return new Date(2000, month - 1, 1).toLocaleDateString('en-US', { month: 'long' })
  }
  
  const toggleRowExpansion = (rentId) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(rentId)) {
      newExpanded.delete(rentId)
    } else {
      newExpanded.add(rentId)
    }
    setExpandedRows(newExpanded)
  }
  
  const openPaymentModal = (rent) => {
    setSelectedRent(rent)
    setPaymentModalOpen(true)
  }
  
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Rent Management
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchRents}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setGenerateModalOpen(true)}
          >
            Generate Rent
          </Button>
        </Stack>
      </Box>
      
      {/* Month/Year Selector */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {[...Array(12)].map((_, i) => (
                <MenuItem key={i + 1} value={i + 1}>
                  {getMonthName(i + 1)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() - 2 + i
                return (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                )
              })}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" textAlign="center">
              {getMonthName(selectedMonth)} {selectedYear}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
            <CardContent>
              <Typography variant="h6">Total Rent</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold' }}>
                {formatCurrency(stats.total)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
            <CardContent>
              <Typography variant="h6">Paid</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold' }}>
                {formatCurrency(stats.paid)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
            <CardContent>
              <Typography variant="h6">Pending</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold' }}>
                {formatCurrency(stats.pending)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
            <CardContent>
              <Typography variant="h6">Overdue</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold' }}>
                {formatCurrency(stats.overdue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Rent Records Table */}
      <Paper>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
            <CircularProgress />
          </Box>
        ) : rents.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <ReceiptIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No rent records found for this month
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Click "Generate Rent" to create rent records for occupied houses
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell>House</TableCell>
                  <TableCell>Tenant</TableCell>
                  <TableCell align="right">Base Rent</TableCell>
                  <TableCell align="right">Maintenance</TableCell>
                  <TableCell align="right">Electricity</TableCell>
                  <TableCell align="right">Arrears</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="right">Paid</TableCell>
                  <TableCell align="right">Balance</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rents.map((rent) => (
                  <>
                    <TableRow key={rent.id} hover>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => toggleRowExpansion(rent.id)}
                          disabled={!rent.transactions || rent.transactions.length === 0}
                        >
                          {expandedRows.has(rent.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {rent.houseName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {rent.buildingName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{rent.tenantName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {rent.tenantPhone}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{formatCurrency(rent.baseRent)}</TableCell>
                      <TableCell align="right">{formatCurrency(rent.maintenanceCharge)}</TableCell>
                      <TableCell align="right">{formatCurrency(rent.electricityCharge)}</TableCell>
                      <TableCell align="right">
                        {rent.arrears > 0 ? (
                          <Chip label={formatCurrency(rent.arrears)} color="error" size="small" />
                        ) : (
                          formatCurrency(0)
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold">{formatCurrency(rent.totalAmount)}</Typography>
                      </TableCell>
                      <TableCell align="right">{formatCurrency(rent.paidAmount)}</TableCell>
                      <TableCell align="right">
                        <Typography
                          fontWeight="bold"
                          color={rent.balance > 0 ? 'error.main' : 'success.main'}
                        >
                          {formatCurrency(rent.balance)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={rent.status} color={getStatusColor(rent.status)} size="small" />
                      </TableCell>
                      <TableCell>{formatDate(rent.dueDate)}</TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<PaymentIcon />}
                          onClick={() => openPaymentModal(rent)}
                          disabled={rent.status === 'PAID'}
                        >
                          Pay
                        </Button>
                      </TableCell>
                    </TableRow>
                    
                    {/* Expandable Transaction History */}
                    <TableRow>
                      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={13}>
                        <Collapse in={expandedRows.has(rent.id)} timeout="auto" unmountOnExit>
                          <Box sx={{ margin: 2 }}>
                            <Typography variant="h6" gutterBottom>
                              Payment History
                            </Typography>
                            {rent.transactions && rent.transactions.length > 0 ? (
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell align="right">Amount</TableCell>
                                    <TableCell>Method</TableCell>
                                    <TableCell>Reference</TableCell>
                                    <TableCell>Recorded By</TableCell>
                                    <TableCell>Notes</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {rent.transactions.map((txn) => (
                                    <TableRow key={txn.id}>
                                      <TableCell>{formatDate(txn.paymentDate)}</TableCell>
                                      <TableCell align="right">{formatCurrency(txn.amount)}</TableCell>
                                      <TableCell>{txn.paymentMethod || 'N/A'}</TableCell>
                                      <TableCell>{txn.transactionReference || 'N/A'}</TableCell>
                                      <TableCell>{txn.recordedByName}</TableCell>
                                      <TableCell>{txn.notes || '-'}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                No payments recorded yet
                              </Typography>
                            )}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
      
      {/* Generate Rent Modal */}
      <GenerateRentModal
        open={generateModalOpen}
        onClose={() => setGenerateModalOpen(false)}
        onSubmit={handleGenerateRent}
      />
      
      {/* Record Payment Modal */}
      <RecordPaymentModal
        open={paymentModalOpen}
        rent={selectedRent}
        onClose={() => {
          setPaymentModalOpen(false)
          setSelectedRent(null)
        }}
        onSubmit={handleRecordPayment}
      />
    </Box>
  )
}

// Generate Rent Modal Component
const GenerateRentModal = ({ open, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    dueDate: '',
    notes: '',
  })
  
  useEffect(() => {
    if (open) {
      // Set default due date to 5th of next month
      const nextMonth = new Date()
      nextMonth.setMonth(nextMonth.getMonth() + 1)
      nextMonth.setDate(5)
      setFormData({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        dueDate: nextMonth.toISOString().split('T')[0],
        notes: '',
      })
    }
  }, [open])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }
  
  const getMonthName = (month) => {
    return new Date(2000, month - 1, 1).toLocaleDateString('en-US', { month: 'long' })
  }
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <CalendarIcon />
            Generate Rent
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Alert severity="info">
                This will generate rent records for all occupied houses for the selected month.
                Arrears from unpaid previous months will be automatically included.
              </Alert>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Month"
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
              >
                {[...Array(12)].map((_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>
                    {getMonthName(i + 1)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Year"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              >
                {[...Array(5)].map((_, i) => {
                  const year = new Date().getFullYear() - 2 + i
                  return (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  )
                })}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                required
                label="Due Date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                helperText="Payment due date for this month's rent"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Notes (Optional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any notes about this month's rent..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            Generate Rent
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

// Record Payment Modal Component
const RecordPaymentModal = ({ open, rent, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    rentRecordId: null,
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CASH',
    transactionReference: '',
    notes: '',
  })
  
  useEffect(() => {
    if (rent) {
      setFormData({
        rentRecordId: rent.id,
        amount: rent.balance || '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'CASH',
        transactionReference: '',
        notes: '',
      })
    }
  }, [rent])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0)
  }
  
  if (!rent) return null
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <PaymentIcon />
            Record Payment
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">House:</Typography>
                    <Typography variant="body2" fontWeight="bold">{rent.houseName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Tenant:</Typography>
                    <Typography variant="body2" fontWeight="bold">{rent.tenantName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Amount:</Typography>
                    <Typography variant="body1" fontWeight="bold">{formatCurrency(rent.totalAmount)}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Balance Due:</Typography>
                    <Typography variant="body1" fontWeight="bold" color="error.main">
                      {formatCurrency(rent.balance)}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Amount Received"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                inputProps={{ min: 0, step: 0.01, max: rent.balance }}
                helperText={`Max: ${formatCurrency(rent.balance)}`}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Payment Date"
                value={formData.paymentDate}
                onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                select
                label="Payment Method"
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              >
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="CHEQUE">Cheque</MenuItem>
                <MenuItem value="CARD">Card</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Transaction Reference"
                value={formData.transactionReference}
                onChange={(e) => setFormData({ ...formData, transactionReference: e.target.value })}
                placeholder="Transaction ID, Cheque Number, etc."
                helperText="Optional reference number for this payment"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Notes (Optional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any notes about this payment..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" color="primary">
            Record Payment
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default RentManagement

