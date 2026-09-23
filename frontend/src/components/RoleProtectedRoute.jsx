import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

function RoleProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-blue-500" size={36} />
      </div>
    )
  }

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/access-denied" replace />
  }

  return <Outlet />
}

export default RoleProtectedRoute
