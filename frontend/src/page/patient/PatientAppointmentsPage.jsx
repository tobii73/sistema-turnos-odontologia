import { useState } from 'react'
import { AppointmentCard } from '../../components/patient/AppointmentCard'
import { BookingModal } from '../../components/patient/BookingModal'
import { RescheduleModal } from '../../components/patient/RescheduleModal'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { SuccessMessage } from '../../components/SuccessMessage'
import { useAppointments } from '../../hooks/useAppointments'
import { useAuth } from '../../hooks/useAuth'
import { cancelAppointmentRequest } from '../../services/appointmentService'
import { getErrorMessage } from '../../utils/getErrorMessage'

export function PatientAppointmentsPage() {
  const { accessToken } = useAuth()
  const { appointments, error, isLoading, reload } = useAppointments()
  const [actionError, setActionError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [confirmingCancel, setConfirmingCancel] = useState(null)
  const [success, setSuccess] = useState('')

  async function handleCancel() {
    const id = confirmingCancel.id
    setCancellingId(id)
    setActionError('')
    try {
      await cancelAppointmentRequest(id, accessToken)
      await reload()
      setConfirmingCancel(null)
      setSuccess('El turno fue cancelado correctamente.')
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    } finally {
      setCancellingId(null)
    }
  }

  async function handleCreated() {
    setIsBookingOpen(false)
    await reload()
    setSuccess('El turno fue solicitado correctamente.')
  }

  async function handleRescheduled() {
    setRescheduling(null)
    await reload()
    setSuccess('El turno fue reprogramado y quedó pendiente de confirmación.')
  }

  return (
    <main className="patient-main">
      <section className="page-heading">
        <div><p className="eyebrow">Historial personal</p><h1>Mis turnos</h1><p>Consultá el estado y los detalles de todas tus citas.</p></div>
        <button className="primary-button booking-button" onClick={() => setIsBookingOpen(true)} type="button">+ Solicitar turno</button>
      </section>
      {(error || actionError) && <p className="message error">{error || actionError}</p>}
      <SuccessMessage>{success}</SuccessMessage>
      {isLoading && <LoadingSpinner label="Cargando turnos…" />}
      {!isLoading && appointments.length === 0 && <p className="empty-state">Aún no registraste ningún turno.</p>}
      <div className="appointments-list">
        {appointments.map((appointment) => <AppointmentCard appointment={appointment} isCancelling={cancellingId === appointment.id} key={appointment.id} onCancel={setConfirmingCancel} onReschedule={setRescheduling} />)}
      </div>
      {isBookingOpen && <BookingModal onClose={() => setIsBookingOpen(false)} onCreated={handleCreated} />}
      {rescheduling && <RescheduleModal appointment={rescheduling} onClose={() => setRescheduling(null)} onUpdated={handleRescheduled} />}
      {confirmingCancel && <ConfirmDialog confirmLabel="Cancelar turno" isWorking={cancellingId === confirmingCancel.id} message="Esta acción liberará el horario para otros pacientes y no puede deshacerse." onCancel={() => setConfirmingCancel(null)} onConfirm={handleCancel} title="¿Cancelar este turno?" />}
    </main>
  )
}
