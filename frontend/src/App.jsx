import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import LandlordDashboard from './pages/landlord/Dashboard'
import Buildings from './pages/landlord/Buildings'
import BuildingDetails from './pages/landlord/BuildingDetails'
import Houses from './pages/landlord/Houses'
import Tenants from './pages/landlord/Tenants'
import RentManagement from './pages/landlord/RentManagement'

// Components
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const { user } = useAuthStore()

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        
        <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route path="/dashboard" element={<LandlordDashboard />} />
          <Route path="/buildings" element={<Buildings />} />
          <Route path="/buildings/:id" element={<BuildingDetails />} />
          <Route path="/houses" element={<Houses />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/rent" element={<RentManagement />} />
        </Route>
        
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  )
}

export default App

