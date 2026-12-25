import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'

import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Guests from './pages/Guests'
import Bookings from './pages/Bookings'
import CheckIn from './pages/CheckIn'
import CheckOut from './pages/CheckOut'
import Reports from './pages/Reports'
import UsersPage from './pages/Users'
import SettingsPage from './pages/Settings'
import AccessDenied from './pages/AccessDenied'

import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import RoleProtectedRoute from './components/RoleProtectedRoute'

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Direct entry to Dashboard (no login page) */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected Routes Wrapper */}
          <Route element={<ProtectedRoute />}>
           <Route element={<DashboardLayout />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/rooms" element={<Rooms />} />
  <Route path="/guests" element={<Guests />} />
  <Route path="/bookings" element={<Bookings />} />
  <Route path="/check-in" element={<CheckIn />} />
  <Route path="/check-out" element={<CheckOut />} />

              {/* OWNER ONLY Routes */}
              <Route element={<RoleProtectedRoute allowedRoles={['OWNER']} />}>
                <Route path="/reports" element={<Reports />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* Access Denied */}
              <Route path="/access-denied" element={<AccessDenied />} />
            </Route>
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App
