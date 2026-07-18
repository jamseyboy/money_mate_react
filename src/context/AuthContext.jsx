import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { checkSession, login as apiLogin, logout as apiLogout } from '../api/authApi'

const AuthContext = createContext(null)

// status: 'checking' | 'authenticated' | 'unauthenticated'
export function AuthProvider({ children }) {
  const [status, setStatus] = useState('checking')
  const [user, setUser] = useState(null)

  const refreshSession = useCallback(async () => {
    setStatus('checking')
    try {
      const sessionUser = await checkSession()
      if (sessionUser) {
        setUser(sessionUser)
        setStatus('authenticated')
      } else {
        setUser(null)
        setStatus('unauthenticated')
      }
    } catch {
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  const login = async (username, password) => {
    const sessionUser = await apiLogin(username, password)
    setUser(sessionUser)
    setStatus('authenticated')
    return sessionUser
  }

  const logout = async () => {
    try {
      await apiLogout()
    } finally {
      setUser(null)
      setStatus('unauthenticated')
    }
  }

  return (
    <AuthContext.Provider value={{ status, user, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>')
  return ctx
}
