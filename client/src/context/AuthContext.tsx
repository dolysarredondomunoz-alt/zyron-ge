import React, { createContext, useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export type AuthUser = {
  id: string
  email: string
  name: string | null
  role: string
}

type AuthContextType = {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  login: (token: string, user: AuthUser | null) => void
  updateUser: (user: AuthUser) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  isAuthenticated: false,
  login: () => {},
  updateUser: () => {},
  logout: () => {},
})

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('zyron_user')
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate()

  // Lectura síncrona en el primer render: evita que ProtectedRoute redirija a
  // /login al refrescar la página antes de que el token esté disponible.
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('zyron_token')
    } catch {
      return null
    }
  })
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser())

  const login = useCallback((t: string, u: AuthUser | null) => {
    localStorage.setItem('zyron_token', t)
    if (u) {
      localStorage.setItem('zyron_user', JSON.stringify(u))
    }
    setToken(t)
    setUser(u)
  }, [])

  const updateUser = useCallback((u: AuthUser) => {
    localStorage.setItem('zyron_user', JSON.stringify(u))
    setUser(u)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('zyron_token')
    localStorage.removeItem('zyron_user')
    setToken(null)
    setUser(null)
    navigate('/login')
  }, [navigate])

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    login,
    updateUser,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
