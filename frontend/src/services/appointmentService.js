import { apiRequest } from './api'

export function listMyAppointmentsRequest(accessToken) {
  return apiRequest('/appointments/me', { token: accessToken })
}

export function createAppointmentRequest(payload, accessToken) {
  return apiRequest('/appointments', {
    method: 'POST',
    token: accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function cancelAppointmentRequest(appointmentId, accessToken) {
  return apiRequest(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token: accessToken,
  })
}

export function updateAppointmentStatusRequest(appointmentId, action, accessToken) {
  return apiRequest(`/appointments/${appointmentId}/${action}`, {
    method: 'PATCH',
    token: accessToken,
  })
}

export function updateDentistNoteRequest(appointmentId, dentistNote, accessToken) {
  return apiRequest(`/appointments/${appointmentId}/note`, {
    method: 'PATCH',
    token: accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dentist_note: dentistNote }),
  })
}

export function rescheduleAppointmentRequest(appointmentId, startsAt, accessToken) {
  return apiRequest(`/appointments/${appointmentId}/reschedule`, {
    method: 'PATCH',
    token: accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ starts_at: startsAt }),
  })
}
