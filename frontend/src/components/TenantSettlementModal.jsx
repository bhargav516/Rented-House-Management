import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Typography,
  Box,
  Divider,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material'
import {
  Warning as WarningIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { settlementAPI, houseAPI } from '../api/services'

const TenantSettlementModal = ({ open, house, onClose, onConfirm }) => {
  const { enqueueSnackbar } = useSnackbar()
  
  const [settlement, setSettlement] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  
  const [moveOutDate, setMoveOutDate] = useState(new Date().toISOString().split('T')[0])
  const [actualElectricityBill, setActualElectricityBill] = useState('')
  const [markAsPaid, setMarkAsPaid] = useState(false)
  const [finalPaymentReceived, setFinalPaymentReceived] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [notes, setNotes] = useState('')
  
  useEffect(() => {
    if (open && house) {
      fetchSettlement()
    }
  }, [open, house, moveOutDate])
  
  const fetchSettlement = async () => {
    try {
      setLoading(true)
      const response = await settlementAPI.calculateSettlement(house.id, moveOutDate)
      setSettlement(response.data.data)
      
      // Set default payment amount to final amount (if positive)
      if (response.data.data.finalAmount > 0) {
        setFinalPaymentReceived(response.data.data.finalAmount.toString())
      }
    } catch (error) {
      console.error('Failed to calculate settlement:', error)
      enqueueSnackbar('Failed to calculate settlement', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  
  const handleRemoveTenant = async () => {
    try {
      setProcessing(true)
      
      // If mark as paid is checked, process settlement with payment
      if (markAsPaid) {
        await settlementAPI.processSettlement({
          houseId: house.id,
          tenantId: house.tenantId,
          moveOutDate,
          actualElectricityBill: actualElectricityBill ? parseFloat(actualElectricityBill) : null,
          finalPaymentReceived: parseFloat(finalPaymentReceived),
          paymentMethod,
          notes,
          markAsPaid: true,
        })
      }
      
      // Remove tenant from house
      await houseAPI.removeTenant(house.id)
      
      enqueueSnackbar('Tenant removed successfully', { variant: 'success' })
      onConfirm()
      onClose()
    } catch (error) {
      console.error('Failed to remove tenant:', error)
      enqueueSnackbar(error.response?.data?.message || 'Failed to remove tenant', { variant: 'error' })
    } finally {
      setProcessing(false)
    }
  }
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0)
  }
  
  const getMonthName = (month) => {
    return new Date(2000, month - 1, 1).toLocaleDateString('en-US', { month: 'long' })
  }
  
  if (!settlement && !loading) return null
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <WarningIcon color="warning" />
          <Typography variant="h6">Tenant Move-Out Settlement</Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Tenant Info */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">House:</Typography>
                    <Typography variant="body1" fontWeight="bold">{settlement.houseName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Tenant:</Typography>
                    <Typography variant="body1" fontWeight="bold">{settlement.tenantName}</Typography>
                    <Typography variant="caption">{settlement.tenantPhone}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Occupied Since:</Typography>
                    <Typography variant="body2">
                      {new Date(settlement.occupiedDate).toLocaleDateString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Days:</Typography>
                    <Typography variant="body2">{settlement.totalDaysOccupied} days</Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            
            {/* Move-out Date */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Move-Out Date"
                value={moveOutDate}
                onChange={(e) => setMoveOutDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                helperText="Change this to recalculate prorated rent"
              />
            </Grid>
            
            {/* Prorated Rent Calculation */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Current Month ({getMonthName(settlement.currentMonth)} {settlement.currentYear})
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell>Days Occupied in Month</TableCell>
                      <TableCell align="right">
                        {settlement.daysOccupiedInCurrentMonth} / {settlement.daysInCurrentMonth} days
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Base Rent (Prorated)</TableCell>
                      <TableCell align="right">
                        {formatCurrency(settlement.proratedRent)}
                        <Typography variant="caption" display="block" color="text.secondary">
                          ({formatCurrency(settlement.baseRentPerDay)}/day × {settlement.daysOccupiedInCurrentMonth} days)
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Maintenance (Prorated)</TableCell>
                      <TableCell align="right">{formatCurrency(settlement.proratedMaintenance)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            
            {/* Pending Arrears */}
            {settlement.pendingRentArrears > 0 && (
              <Grid item xs={12}>
                <Alert severity="warning">
                  <Typography variant="subtitle2">Pending Rent Arrears</Typography>
                  <Typography variant="h6">{formatCurrency(settlement.pendingRentArrears)}</Typography>
                  <Typography variant="caption">From previous months</Typography>
                </Alert>
              </Grid>
            )}
            
            {/* Electricity Bill */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="Actual Electricity Bill (₹)"
                value={actualElectricityBill}
                onChange={(e) => setActualElectricityBill(e.target.value)}
                placeholder={settlement.estimatedElectricity.toString()}
                helperText={`Estimated: ${formatCurrency(settlement.estimatedElectricity)}. Enter actual bill amount.`}
              />
            </Grid>
            
            {/* Final Calculation */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell><strong>Prorated Rent</strong></TableCell>
                      <TableCell align="right">{formatCurrency(settlement.proratedRent)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Prorated Maintenance</strong></TableCell>
                      <TableCell align="right">{formatCurrency(settlement.proratedMaintenance)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Electricity</strong></TableCell>
                      <TableCell align="right">
                        {formatCurrency(actualElectricityBill || settlement.estimatedElectricity)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Pending Arrears</strong></TableCell>
                      <TableCell align="right">{formatCurrency(settlement.pendingRentArrears)}</TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: 'primary.light' }}>
                      <TableCell><strong>Total Due</strong></TableCell>
                      <TableCell align="right">
                        <Typography variant="h6" fontWeight="bold">
                          {formatCurrency(settlement.totalDue)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: 'success.light' }}>
                      <TableCell><strong>Less: Security Deposit</strong></TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="success.dark">
                          - {formatCurrency(settlement.securityDeposit)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: settlement.finalAmount >= 0 ? 'warning.light' : 'info.light' }}>
                      <TableCell><strong>Final Amount</strong></TableCell>
                      <TableCell align="right">
                        <Typography variant="h5" fontWeight="bold">
                          {settlement.finalAmount >= 0 ? 
                            `${formatCurrency(settlement.finalAmount)} (To Collect)` : 
                            `${formatCurrency(Math.abs(settlement.finalAmount))} (To Refund)`
                          }
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            
            {/* Important Notes */}
            <Grid item xs={12}>
              <Alert severity="info" icon={<ReceiptIcon />}>
                <Typography variant="subtitle2" gutterBottom>Important Notes:</Typography>
                <Typography variant="caption" component="div" style={{ whiteSpace: 'pre-line' }}>
                  {settlement.notes}
                </Typography>
              </Alert>
            </Grid>
            
            {/* Payment Recording */}
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <FormControlLabel
                control={
                  <Checkbox 
                    checked={markAsPaid} 
                    onChange={(e) => setMarkAsPaid(e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">Record Final Payment</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Check this to record that payment has been received/settled
                    </Typography>
                  </Box>
                }
              />
            </Grid>
            
            {markAsPaid && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    type="number"
                    label="Payment Received (₹)"
                    value={finalPaymentReceived}
                    onChange={(e) => setFinalPaymentReceived(e.target.value)}
                    helperText={settlement.finalAmount >= 0 ? 
                      "Amount received from tenant" : 
                      "Amount refunded to tenant"
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    select
                    label="Payment Method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    SelectProps={{ native: true }}
                  >
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="OTHER">Other</option>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any additional notes about the settlement..."
                  />
                </Grid>
              </>
            )}
          </Grid>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={processing}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          color="warning"
          onClick={handleRemoveTenant}
          disabled={processing || (markAsPaid && !finalPaymentReceived)}
          startIcon={processing ? <CircularProgress size={20} /> : <PaymentIcon />}
        >
          {processing ? 'Processing...' : 'Confirm & Remove Tenant'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default TenantSettlementModal

