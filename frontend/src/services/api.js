const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
let authHandlers = null
let refreshPromise = null

export function configureApiAuth(handlers) {
  authHandlers = handlers
  return () => {
    if (authHandlers === handlers) authHandlers = null
  }
}

export async function apiRequest(path, options = {}) {
  const { token, headers, skipAuthRetry = false, ...requestOptions } = options
  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (response.status === 401 && token && !skipAuthRetry && authHandlers) {
    try {
      if (!refreshPromise) {
        refreshPromise = authHandlers.refreshSession().finally(() => { refreshPromise = null })
      }
      const renewedSession = await refreshPromise
      if (!renewedSession?.accessToken) throw new Error('No se pudo renovar la sesión')
      return apiRequest(path, { ...options, token: renewedSession.accessToken, skipAuthRetry: true })
    } catch (error) {
      authHandlers.logout()
      throw error
    }
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(data?.detail ?? 'No se pudo completar la solicitud')
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}
