import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const axiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error
    
    // Handle 401 Unauthorized - JWT expired or invalid
    if (response?.status === 401) {
      const errorData = response?.data
      const errorMessage = errorData?.message || 'Your session has expired. Please login again.'
      
      // Clear auth state
      useAuthStore.getState().logout()
      
      // Store the error message for display on login page
      sessionStorage.setItem('authError', errorMessage)
      
      // Redirect to login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    
    // Handle 403 Forbidden
    if (response?.status === 403) {
      console.error('Access forbidden:', response?.data?.message)
    }
    
    return Promise.reject(error)
  }
)

export default axiosInstance

