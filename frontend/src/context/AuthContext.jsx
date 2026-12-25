import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const DEFAULT_USER = {
  id: 1,
  username: 'owner',
  role: 'OWNER',
}

export function AuthProvider({ children }) {
  const user = DEFAULT_USER
  const loading = false

  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    return sessionStorage.getItem('adminUnlocked') === 'true'
  })

  const unlockAdmin = async (password) => {
    try {
      const response = await api.post('/api/auth/verify-admin', { password })
      if (response.data?.verified) {
        sessionStorage.setItem('adminUnlocked', 'true')
        setAdminUnlocked(true)
        return { success: true }
      }
      return { success: false, message: 'Incorrect password' }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Incorrect password',
      }
    }
  }

  const lockAdmin = () => {
    sessionStorage.removeItem('adminUnlocked')
    setAdminUnlocked(false)
  }

  const login = async () => ({ success: true, role: DEFAULT_USER.role })
  const logout = () => {}
  const isAuthenticated = () => true
  const hasRole = (role) => user.role === role

  return (
    <AuthContext.Provider
      value={{
        user,
        token: null,
        loading,
        adminUnlocked,
        unlockAdmin,
        lockAdmin,
        login,
        logout,
        isAuthenticated,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
