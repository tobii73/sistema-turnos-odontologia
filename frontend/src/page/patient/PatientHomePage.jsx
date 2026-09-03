import { useState } from 'react'
import { AppointmentCard } from '../../components/patient/AppointmentCard'
import { BookingModal } from '../../components/patient/BookingModal'
import { useAppointments } from '../../hooks/useAppointments'
import { useAuth } from '../../hooks/useAuth'
import { isUpcomingAppointment } from '../../utils/appointmentFormat'

export function PatientHomePage() {
  const { user } = useAuth()
  const { appointments, error, isLoading, reload } = useAppointments()
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const nextAppointment = appointments.filter(isUpcomingAppointment)[0]

  async function handleCreated() {
    setIsBookingOpen(false)
    await reload()
  }

  return (
    <main className="patient-main">
      <section className="welcome-row">
        <div><p className="eyebrow">Panel del paciente</p><h1>Hola, {user.full_name.split(' ')[0]}</h1><p>Organizá tu próxima visita sin llamadas ni esperas.</p></div>
        <button className="primary-button booking-button" onClick={() => setIsBookingOpen(true)} type="button">+ Solicitar turno</button>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">Tu agenda</p><h2>Próximo turno</h2></div></div>
        {isLoading && <p className="empty-state">Cargando tu próximo turno…</p>}
        {error && <p className="message error">{error}</p>}
        {!isLoading && !error && nextAppointment && <AppointmentCard appointment={nextAppointment} />}
        {!isLoading && !error && !nextAppointment && (
          <div className="empty-state"><span className="empty-icon">◷</span><h3>Todavía no tenés turnos programados</h3><p>Elegí un odontólogo y encontrá un horario que te resulte cómodo.</p><button className="text-button" onClick={() => setIsBookingOpen(true)} type="button">Solicitar mi primer turno →</button></div>
        )}
      </section>
      {isBookingOpen && <BookingModal onClose={() => setIsBookingOpen(false)} onCreated={handleCreated} />}
    </main>
  )
}
