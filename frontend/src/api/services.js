import axios from './axios'

// Auth APIs
export const authAPI = {
  login: (credentials) => axios.post('/auth/login', credentials),
  register: (userData) => axios.post('/auth/register', userData),
}

// Building APIs
export const buildingAPI = {
  getAll: () => axios.get('/buildings'),
  getById: (id) => axios.get(`/buildings/${id}`),
  getByLandlord: (landlordId) => axios.get(`/buildings/landlord/${landlordId}`),
  create: (data) => axios.post('/buildings', data),
  update: (id, data) => axios.put(`/buildings/${id}`, data),
  delete: (id) => axios.delete(`/buildings/${id}`),
}

// Floor APIs
export const floorAPI = {
  getById: (id) => axios.get(`/floors/${id}`),
  getByBuilding: (buildingId) => axios.get(`/floors/building/${buildingId}`),
  create: (data) => axios.post('/floors', data),
  update: (id, data) => axios.put(`/floors/${id}`, data),
  delete: (id) => axios.delete(`/floors/${id}`),
}

// House APIs
export const houseAPI = {
  getById: (id) => axios.get(`/houses/${id}`),
  getByFloor: (floorId) => axios.get(`/houses/floor/${floorId}`),
  getByBuilding: (buildingId) => axios.get(`/houses/building/${buildingId}`),
  getByLandlord: (landlordId) => axios.get(`/houses/landlord/${landlordId}`),
  create: (data) => axios.post('/houses', data),
  update: (id, data) => axios.put(`/houses/${id}`, data),
  delete: (id) => axios.delete(`/houses/${id}`),
  assignTenant: (data) => axios.post('/houses/assign-tenant', data),
  removeTenant: (id) => axios.post(`/houses/${id}/remove-tenant`),
}

// User/Tenant APIs
export const userAPI = {
  getById: (id) => axios.get(`/users/${id}`),
  getAllTenants: () => axios.get('/users/tenants'),
  getAvailableTenants: () => axios.get('/users/tenants/available'),
  updateStatus: (id, status) => axios.put(`/users/${id}/status`, null, { params: { status } }),
}

// Document APIs
export const documentAPI = {
  uploadTenantDocument: (formData) => axios.post('/documents/upload-tenant-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  downloadDocument: (userId, documentType) => axios.get(`/documents/download/${userId}/${documentType}`, {
    responseType: 'blob'
  }),
}

// Rent APIs
export const rentAPI = {
  generateRent: (data) => axios.post('/rents/generate', data),
  recordPayment: (data) => axios.post('/rents/payment', data),
  getRentsByMonth: (year, month) => axios.get(`/rents/month/${year}/${month}`),
  getPendingRents: () => axios.get('/rents/pending'),
  getRentById: (rentRecordId) => axios.get(`/rents/${rentRecordId}`),
  getRentHistoryByHouse: (houseId) => axios.get(`/rents/house/${houseId}`),
  getRentHistoryByTenant: (tenantId) => axios.get(`/rents/tenant/${tenantId}`),
  getMonthlyStatistics: (buildingId, floorId, numberOfMonths = 12) => {
    const params = { numberOfMonths }
    if (buildingId) params.buildingId = buildingId
    if (floorId) params.floorId = floorId
    return axios.get('/rents/statistics/monthly', { params })
  },
}

// Tenant Settlement APIs
export const settlementAPI = {
  calculateSettlement: (houseId, moveOutDate) => axios.get(`/settlement/calculate/${houseId}`, {
    params: moveOutDate ? { moveOutDate } : {}
  }),
  processSettlement: (data) => axios.post('/settlement/process', data),
}

// File APIs
export const fileAPI = {
  upload: (formData) => axios.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  download: (filePath) => axios.get('/files/download', {
    params: { filePath },
    responseType: 'blob'
  }),
}

