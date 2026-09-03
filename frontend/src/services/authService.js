import { apiRequest } from './api'

export function loginRequest({ email, password }) {
  const body = new URLSearchParams({ username: email, password })
  return apiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

export function registerRequest({ fullName, email, password }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ full_name: fullName, email, password }),
  })
}

export function refreshTokenRequest(refreshToken) {
  return apiRequest('/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
    skipAuthRetry: true,
  })
}
