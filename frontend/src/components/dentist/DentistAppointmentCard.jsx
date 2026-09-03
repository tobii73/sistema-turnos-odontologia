import { useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  updateAppointmentStatusRequest,
  updateDentistNoteRequest,
} from '../../services/appointmentService'
import {
  appointmentStatus,
  formatAppointmentDate,
  formatAppointmentTime,
} from '../../utils/appointmentFormat'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { ConfirmDialog } from '../ConfirmDialog'
import { SuccessMessage } from '../SuccessMessage'

export function DentistAppointmentCard({ appointment, onUpdated, compact = false }) {
  const { accessToken } = useAuth()
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState(appointment.dentist_note ?? '')
  const [isEditingNote, setIsEditingNote] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [success, setSuccess] = useState('')
  const [now] = useState(() => Date.now())
  const actionLock = useRef(false)
  const canComplete = appointment.status === 'confirmed' && new Date(appointment.ends_at).getTime() <= now
  const canCancel = ['pending', 'confirmed'].includes(appointment.status)
    && new Date(appointment.starts_at).getTime() - now > 24 * 60 * 60 * 1000

  async function runAction(action) {
    if (actionLock.current) return
    actionLock.current = true
    setIsWorking(true)
    setError('')
    setSuccess('')
    try {
      await updateAppointmentStatusRequest(appointment.id, action, accessToken)
      await onUpdated?.()
      setConfirmation(null)
      setSuccess({ confirm: 'Turno confirmado.', reject: 'Solicitud rechazada.', complete: 'Turno marcado como completado.', cancel: 'Turno cancelado.' }[action])
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      actionLock.current = false
      setIsWorking(false)
    }
  }

  async function saveNote(event) {
    event.preventDefault()
    if (actionLock.current) return
    actionLock.current = true
    setIsWorking(true)
    setError('')
    try {
      await updateDentistNoteRequest(appointment.id, note, accessToken)
      setIsEditingNote(false)
      await onUpdated?.()
      setSuccess('Nota guardada correctamente.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      actionLock.current = false
      setIsWorking(false)
    }
  }

  return (
    <article className={`dentist-appointment-card ${compact ? 'compact' : ''}`}>
      <div className="appointment-date">
        <strong>{formatAppointmentTime(appointment.starts_at)}</strong>
        <span>{formatAppointmentDate(appointment.starts_at)}</span>
      </div>
      <div className="appointment-details">
        <span className={`status status-${appointment.status}`}>{appointmentStatus[appointment.status]}</span>
        <h3>{appointment.patient.full_name}</h3>
        <p>{appointment.reason}</p>
        {!compact && appointment.dentist_note && !isEditingNote && <p className="dentist-note">Nota: {appointment.dentist_note}</p>}
      </div>
      {!compact && (
        <div className="appointment-actions">
          {appointment.status === 'pending' && <>
            <button className="small-button primary" disabled={isWorking} onClick={() => runAction('confirm')} type="button">Confirmar</button>
            <button className="small-button danger" disabled={isWorking} onClick={() => setConfirmation('reject')} type="button">Rechazar</button>
          </>}
          {canComplete && <button className="small-button primary" disabled={isWorking} onClick={() => setConfirmation('complete')} type="button">Completar</button>}
          {canCancel && <button className="small-button neutral" disabled={isWorking} onClick={() => setConfirmation('cancel')} type="button">Cancelar</button>}
          <button className="small-button neutral" disabled={isWorking} onClick={() => setIsEditingNote((value) => !value)} type="button">{appointment.dentist_note ? 'Editar nota' : 'Agregar nota'}</button>
        </div>
      )}
      {error && <p className="message error card-message">{error}</p>}
      <div className="card-message"><SuccessMessage>{success}</SuccessMessage></div>
      {!compact && isEditingNote && (
        <form className="note-form" onSubmit={saveNote}>
          <label htmlFor={`note-${appointment.id}`}>Nota profesional</label>
          <textarea id={`note-${appointment.id}`} maxLength="2000" minLength="1" onChange={(event) => setNote(event.target.value)} required value={note} />
          <div><button className="small-button neutral" onClick={() => setIsEditingNote(false)} type="button">Volver</button><button className="small-button primary" disabled={isWorking} type="submit">Guardar nota</button></div>
        </form>
      )}
      {confirmation && <ConfirmDialog confirmLabel={{ reject: 'Rechazar solicitud', complete: 'Marcar completado', cancel: 'Cancelar turno' }[confirmation]} isWorking={isWorking} message={{ reject: 'El paciente verá que su solicitud fue rechazada.', complete: 'Confirmá que la atención ya finalizó.', cancel: 'El horario quedará liberado y la acción no puede deshacerse.' }[confirmation]} onCancel={() => setConfirmation(null)} onConfirm={() => runAction(confirmation)} title={{ reject: '¿Rechazar esta solicitud?', complete: '¿Completar este turno?', cancel: '¿Cancelar este turno?' }[confirmation]} tone={confirmation === 'complete' ? 'primary' : 'danger'} />}
    </article>
  )
}
