import { useState } from 'react'
import {
  appointmentStatus,
  formatAppointmentDate,
  formatAppointmentTime,
} from '../../utils/appointmentFormat'

export function AppointmentCard({ appointment, onCancel, onReschedule, isCancelling = false }) {
  const canCancel = ['pending', 'confirmed'].includes(appointment.status)
  const [now] = useState(() => Date.now())
  const hasEnoughNotice = new Date(appointment.starts_at).getTime() - now > 24 * 60 * 60 * 1000
  return (
    <article className="appointment-card">
      <div className="appointment-date">
        <strong>{formatAppointmentTime(appointment.starts_at)}</strong>
        <span>{formatAppointmentDate(appointment.starts_at)}</span>
      </div>
      <div className="appointment-details">
        <span className={`status status-${appointment.status}`}>
          {appointmentStatus[appointment.status] ?? appointment.status}
        </span>
        <h3>{appointment.dentist.full_name}</h3>
        <p>{appointment.dentist.specialty}</p>
        <p className="appointment-reason">Motivo: {appointment.reason}</p>
      </div>
      {canCancel && hasEnoughNotice && <div className="patient-appointment-actions">
        {onReschedule && <button className="text-button" disabled={isCancelling} onClick={() => onReschedule(appointment)} type="button">Reprogramar</button>}
        {onCancel && <button className="text-button danger" disabled={isCancelling} onClick={() => onCancel(appointment)} type="button">{isCancelling ? 'Cancelando…' : 'Cancelar turno'}</button>}
      </div>}
      {canCancel && !hasEnoughNotice && <small className="notice-policy">Ya no puede modificarse: faltan menos de 24 horas.</small>}
    </article>
  )
}
