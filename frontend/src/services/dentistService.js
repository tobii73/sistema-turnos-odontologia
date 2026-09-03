import { apiRequest } from './api'

export function listDentistsRequest() {
  return apiRequest('/dentists')
}

export function listAvailableSlotsRequest(dentistId, date) {
  const query = new URLSearchParams({ target_date: date })
  return apiRequest(`/dentists/${dentistId}/available-slots?${query}`)
}

export function getDentistAvailabilityRequest(dentistId) {
  return apiRequest(`/dentists/${dentistId}/availability`)
}

export function createAvailabilityRequest(payload, accessToken) {
  return apiRequest('/dentists/me/availability', {
    method: 'POST',
    token: accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function deleteAvailabilityRequest(availabilityId, accessToken) {
  return apiRequest(`/dentists/me/availability/${availabilityId}`, {
    method: 'DELETE',
    token: accessToken,
  })
}

export function getMyDentistProfileRequest(accessToken) {
  return apiRequest('/dentists/me/profile', { token: accessToken })
}

export function updateMyDentistProfileRequest(payload, accessToken) {
  return apiRequest('/dentists/me/profile', {
    method: 'PATCH',
    token: accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
