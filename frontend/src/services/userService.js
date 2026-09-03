import { apiRequest } from './api'

export function getCurrentUserRequest(accessToken) {
  return apiRequest('/users/me', { token: accessToken })
}
