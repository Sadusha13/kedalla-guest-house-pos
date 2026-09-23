import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()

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

  return <Outlet />
}

export default ProtectedRoute
