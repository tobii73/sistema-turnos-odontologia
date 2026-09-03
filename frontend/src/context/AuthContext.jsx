import { useCallback, useEffect, useState } from 'react'
import { loginRequest, refreshTokenRequest, registerRequest } from '../services/authService'
import { getCurrentUserRequest } from '../services/userService'
import { configureApiAuth } from '../services/api'
import { AuthContext } from './AuthContextValue'

const TOKEN_STORAGE_KEY = 'odontologia.auth'

function readStoredSession() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_STORAGE_KEY)) ?? null
  } catch {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  const [isLoading, setIsLoading] = useState(true)

  const saveSession = useCallback((tokens, user = null) => {
    const nextSession = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      tokenType: tokens.token_type,
      user,
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    return nextSession
  }, [])

  const login = useCallback(async (credentials) => {
    const tokens = await loginRequest(credentials)
    const user = await getCurrentUserRequest(tokens.access_token)
    saveSession(tokens, user)
    return user
  }, [saveSession])
  const register = useCallback((payload) => registerRequest(payload), [])
  const refreshSession = useCallback(async () => {
    if (!session?.refreshToken) return null
    const tokens = await refreshTokenRequest(session.refreshToken)
    const user = await getCurrentUserRequest(tokens.access_token)
    return saveSession(tokens, user)
  }, [saveSession, session])
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setSession(null)
  }, [])

  const accessToken = session?.accessToken
  const refreshToken = session?.refreshToken

  useEffect(() => {
    let cancelled = false

    async function restoreUser() {
      if (!accessToken) {
        if (!cancelled) setIsLoading(false)
        return
      }

      try {
        const user = await getCurrentUserRequest(accessToken)
        if (!cancelled) setSession((current) => ({ ...current, user }))
      } catch (error) {
        try {
          if (!refreshToken) throw error
          const tokens = await refreshTokenRequest(refreshToken)
          const user = await getCurrentUserRequest(tokens.access_token)
          if (!cancelled) saveSession(tokens, user)
        } catch {
          if (!cancelled) logout()
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    restoreUser()

    return () => { cancelled = true }
  }, [accessToken, logout, refreshToken, saveSession])

  useEffect(() => configureApiAuth({ refreshSession, logout }), [logout, refreshSession])

  const value = {
    accessToken: session?.accessToken ?? null,
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.accessToken),
    isLoading,
    login,
    register,
    refreshSession,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
