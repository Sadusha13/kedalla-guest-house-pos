import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null
  })

  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    // Verify token validity on load if token exists
    if (token) {
      api.get('/api/auth/me')
        .then((res) => {
          setUser(res.data)
          localStorage.setItem('user', JSON.stringify(res.data))
        })
        .catch(() => {
          logout()
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token, logout])

  const login = async (username, password) => {
    try {
      const response = await api.post('/api/auth/login', { username, password })
      const { token: jwtToken, user: userData } = response.data

      localStorage.setItem('token', jwtToken)
      localStorage.setItem('user', JSON.stringify(userData))

      setToken(jwtToken)
      setUser(userData)

      return { success: true, role: userData.role }
    } catch (err) {
      console.error('Login error:', err)
      const errorMsg = err.response?.data?.message || 'Invalid username or password'
      return { success: false, message: errorMsg }
    }
  }

  const isAuthenticated = () => {
    return !!token && !!user
  }

  const hasRole = (role) => {
    return user?.role === role
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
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
