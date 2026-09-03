import { useEffect, useRef, useState } from 'react'
import { createAppointmentRequest } from '../../services/appointmentService'
import { listAvailableSlotsRequest, listDentistsRequest } from '../../services/dentistService'
import { formatAppointmentTime } from '../../utils/appointmentFormat'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { useAuth } from '../../hooks/useAuth'

function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function BookingModal({ onClose, onCreated }) {
  const { accessToken } = useAuth()
  const [dentists, setDentists] = useState([])
  const [slots, setSlots] = useState([])
  const [dentistId, setDentistId] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLock = useRef(false)

  useEffect(() => {
    listDentistsRequest()
      .then(setDentists)
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    if (!dentistId || !date) return
    listAvailableSlotsRequest(dentistId, date)
      .then(setSlots)
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setIsLoading(false))
  }, [date, dentistId])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  function handleDentistChange(event) {
    setDentistId(event.target.value)
    setSlot('')
    setSlots([])
    if (date && event.target.value) setIsLoading(true)
  }

  function handleDateChange(event) {
    setDate(event.target.value)
    setSlot('')
    setSlots([])
    if (dentistId && event.target.value) setIsLoading(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitLock.current) return
    submitLock.current = true
    setError('')
    setIsSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      await createAppointmentRequest({
        dentist_id: Number(dentistId),
        starts_at: slot,
        reason: form.get('reason'),
      }, accessToken)
      onCreated()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      submitLock.current = false
      setIsSubmitting(false)
    }
  }

  function handleClose() {
    if (!isSubmitting) onClose()
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && handleClose()}>
      <section aria-labelledby="booking-title" aria-modal="true" className="booking-modal" role="dialog">
        <button aria-label="Cerrar" className="modal-close" disabled={isSubmitting} onClick={handleClose} type="button">×</button>
        <p className="eyebrow">Nuevo turno</p>
        <h2 id="booking-title">Solicitar un turno</h2>
        <p className="muted">Elegí el profesional, la fecha y un horario disponible.</p>
        {error && <p className="message error">{error}</p>}
        <form aria-busy={isSubmitting} onSubmit={handleSubmit}>
          <fieldset className="booking-fields" disabled={isSubmitting}>
          <label className="form-field" htmlFor="dentist">
            <span>Odontólogo</span>
            <select id="dentist" required value={dentistId} onChange={handleDentistChange}>
              <option value="">Seleccionar profesional</option>
              {dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.full_name} — {dentist.specialty}</option>)}
            </select>
          </label>
          <label className="form-field" htmlFor="appointmentDate">
            <span>Fecha</span>
            <input id="appointmentDate" min={todayString()} required type="date" value={date} onChange={handleDateChange} />
          </label>
          <fieldset className="slot-fieldset" disabled={!dentistId || !date || isLoading}>
            <legend>Horario</legend>
            <div className="slot-grid">
              {slots.map((availableSlot) => (
                <label className={slot === availableSlot.starts_at ? 'selected' : ''} key={availableSlot.starts_at}>
                  <input checked={slot === availableSlot.starts_at} name="slot" onChange={() => setSlot(availableSlot.starts_at)} type="radio" />
                  {formatAppointmentTime(availableSlot.starts_at)}
                </label>
              ))}
            </div>
            {!isLoading && dentistId && date && slots.length === 0 && <p className="empty-inline">No hay horarios libres para esta fecha.</p>}
          </fieldset>
          <label className="form-field" htmlFor="reason">
            <span>Motivo de la consulta</span>
            <textarea id="reason" maxLength="500" minLength="3" name="reason" placeholder="Por ejemplo: control general" required />
          </label>
          <div className="modal-actions">
            <button className="secondary-button" onClick={handleClose} type="button">Volver</button>
            <button className="primary-button" disabled={!slot || isSubmitting} type="submit">{isSubmitting ? 'Reservando…' : 'Confirmar turno'}</button>
          </div>
          </fieldset>
        </form>
      </section>
    </div>
  )
}
