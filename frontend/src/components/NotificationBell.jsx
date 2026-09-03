import { useMemo, useState } from 'react'
import { useAppointments } from '../hooks/useAppointments'
import { useAuth } from '../hooks/useAuth'
import { formatAppointmentDate, formatAppointmentTime } from '../utils/appointmentFormat'

const patientMessages = {
  pending: 'Turno solicitado',
  confirmed: 'Turno confirmado',
  rejected: 'Solicitud rechazada',
  cancelled: 'Turno cancelado',
  completed: 'Atención completada',
}

const dentistMessages = {
  pending: 'Nueva solicitud de turno',
  confirmed: 'Turno confirmado',
  rejected: 'Solicitud rechazada',
  cancelled: 'Turno cancelado',
  completed: 'Atención completada',
}

export function NotificationBell() {
  const { user } = useAuth()
  const { appointments, isLoading } = useAppointments()
  const [isOpen, setIsOpen] = useState(false)
  const [now] = useState(() => Date.now())
  const notifications = useMemo(() => {
    const messages = user.role === 'dentist' ? dentistMessages : patientMessages
    const items = appointments.map((appointment) => ({
      id: `status-${appointment.id}`,
      title: messages[appointment.status],
      detail: `${user.role === 'dentist' ? appointment.patient.full_name : appointment.dentist.full_name} · ${formatAppointmentDate(appointment.starts_at)} a las ${formatAppointmentTime(appointment.starts_at)}`,
      timestamp: new Date(appointment.updated_at).getTime(),
      reminder: false,
    }))
    appointments.filter((appointment) => {
      const distance = new Date(appointment.starts_at).getTime() - now
      return appointment.status === 'confirmed' && distance > 0 && distance <= 24 * 60 * 60 * 1000
    }).forEach((appointment) => items.push({
      id: `reminder-${appointment.id}`,
      title: 'Recordatorio de turno próximo',
      detail: `${formatAppointmentDate(appointment.starts_at)} a las ${formatAppointmentTime(appointment.starts_at)}`,
      timestamp: new Date(appointment.starts_at).getTime(),
      reminder: true,
    }))
    return items.sort((first, second) => second.timestamp - first.timestamp).slice(0, 6)
  }, [appointments, now, user.role])

  return (
    <div className="notification-center">
      <button aria-expanded={isOpen} aria-label="Notificaciones" className="notification-button" onClick={() => setIsOpen((value) => !value)} type="button">🔔{notifications.length > 0 && <span>{notifications.length}</span>}</button>
      {isOpen && <div className="notification-popover">
        <div><strong>Notificaciones</strong><button aria-label="Cerrar notificaciones" onClick={() => setIsOpen(false)} type="button">×</button></div>
        {isLoading && <p>Cargando…</p>}
        {!isLoading && notifications.length === 0 && <p>No hay novedades por ahora.</p>}
        {notifications.map((notification) => <article className={notification.reminder ? 'reminder' : ''} key={notification.id}><strong>{notification.title}</strong><span>{notification.detail}</span></article>)}
      </div>}
    </div>
  )
}
