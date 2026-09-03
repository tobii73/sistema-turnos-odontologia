import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { rescheduleAppointmentRequest } from '../../services/appointmentService'
import { listAvailableSlotsRequest } from '../../services/dentistService'
import { formatAppointmentTime } from '../../utils/appointmentFormat'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { LoadingSpinner } from '../LoadingSpinner'

function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function RescheduleModal({ appointment, onClose, onUpdated }) {
  const { accessToken } = useAuth()
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [slot, setSlot] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLock = useRef(false)

  useEffect(() => {
    if (!date) return
    let cancelled = false
    listAvailableSlotsRequest(appointment.dentist_id, date)
      .then((data) => { if (!cancelled) setSlots(data) })
      .catch((requestError) => { if (!cancelled) setError(getErrorMessage(requestError)) })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [appointment.dentist_id, date])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  function handleDateChange(event) {
    setDate(event.target.value)
    setSlot('')
    setSlots([])
    setError('')
    if (event.target.value) setIsLoading(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitLock.current) return
    submitLock.current = true
    setIsSubmitting(true)
    setError('')
    try {
      await rescheduleAppointmentRequest(appointment.id, slot, accessToken)
      await onUpdated()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      submitLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !isSubmitting && onClose()} role="presentation">
      <section aria-labelledby="reschedule-title" aria-modal="true" className="booking-modal" role="dialog">
        <button aria-label="Cerrar" className="modal-close" disabled={isSubmitting} onClick={onClose} type="button">×</button>
        <p className="eyebrow">Cambiar fecha</p>
        <h2 id="reschedule-title">Reprogramar turno</h2>
        <p className="muted">Con {appointment.dentist.full_name}. El nuevo horario quedará pendiente de confirmación.</p>
        {error && <p className="message error">{error}</p>}
        <form aria-busy={isSubmitting} onSubmit={handleSubmit}>
          <fieldset className="booking-fields" disabled={isSubmitting}>
            <label className="form-field" htmlFor="newDate"><span>Nueva fecha</span><input id="newDate" min={todayString()} onChange={handleDateChange} required type="date" value={date} /></label>
            {isLoading && <LoadingSpinner label="Buscando horarios…" />}
            <fieldset className="slot-fieldset" disabled={!date || isLoading}>
              <legend>Nuevo horario</legend>
              <div className="slot-grid">{slots.map((availableSlot) => <label className={slot === availableSlot.starts_at ? 'selected' : ''} key={availableSlot.starts_at}><input checked={slot === availableSlot.starts_at} name="slot" onChange={() => setSlot(availableSlot.starts_at)} type="radio" />{formatAppointmentTime(availableSlot.starts_at)}</label>)}</div>
              {!isLoading && date && slots.length === 0 && <p className="empty-inline">No hay horarios libres para esta fecha.</p>}
            </fieldset>
            <div className="modal-actions"><button className="secondary-button" onClick={onClose} type="button">Volver</button><button className="primary-button" disabled={!slot || isSubmitting} type="submit">{isSubmitting ? 'Reprogramando…' : 'Confirmar cambio'}</button></div>
          </fieldset>
        </form>
      </section>
    </div>
  )
}
