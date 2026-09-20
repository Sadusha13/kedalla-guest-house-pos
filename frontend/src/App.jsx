import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Guests from './pages/Guests'
import Bookings from './pages/Bookings'
import CheckIn from './pages/CheckIn'
import CheckOut from './pages/CheckOut'

import DashboardLayout from './layouts/DashboardLayout'

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Login */}
        <Route path="/" element={<Login />} />

        <Route path="/check-in" element={<CheckIn />} />

        <Route path="/check-out" element={<CheckOut />} />

        


        {/* Dashboard Layout */}
        <Route element={<DashboardLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/rooms"
            element={<Rooms />}
          />

          <Route
            path="/guests"
            element={<Guests />}
          />

          <Route
            path="/bookings"
            element={<Bookings />}
          />

          <Route
            path="/check-in"
            element={<CheckIn />}
          />

          <Route
            path="/check-out"
            element={<CheckOut />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App