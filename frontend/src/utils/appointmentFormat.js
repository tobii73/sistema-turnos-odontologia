const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const timeFormatter = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
})

export const appointmentStatus = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  rejected: 'Rechazado',
  completed: 'Completado',
}

export function formatAppointmentDate(value) {
  return dateFormatter.format(new Date(value))
}

export function formatAppointmentTime(value) {
  return timeFormatter.format(new Date(value))
}

export function isUpcomingAppointment(appointment) {
  return ['pending', 'confirmed'].includes(appointment.status)
    && new Date(appointment.starts_at) > new Date()
}
