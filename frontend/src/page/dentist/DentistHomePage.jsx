import { Link } from 'react-router-dom'
import { DentistAppointmentCard } from '../../components/dentist/DentistAppointmentCard'
import { useAppointments } from '../../hooks/useAppointments'
import { useAuth } from '../../hooks/useAuth'

function isToday(value) {
  const date = new Date(value)
  const today = new Date()
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate()
}

export function DentistHomePage() {
  const { user } = useAuth()
  const { appointments, error, isLoading } = useAppointments()
  const todayAppointments = appointments.filter((appointment) => isToday(appointment.starts_at) && !['cancelled', 'rejected'].includes(appointment.status))
  const pendingCount = appointments.filter((appointment) => appointment.status === 'pending').length
  const upcomingCount = appointments.filter((appointment) => ['pending', 'confirmed'].includes(appointment.status) && new Date(appointment.starts_at) > new Date()).length
  const nextAppointment = todayAppointments.find((appointment) => new Date(appointment.ends_at) > new Date())

  return (
    <main className="patient-main">
      <section className="welcome-row dentist-welcome">
        <div><p className="eyebrow">Panel profesional</p><h1>Buen día, {user.full_name}</h1><p>Este es el estado de tu agenda para hoy.</p></div>
        <Link className="primary-button booking-button" to="/dentista/agenda">Abrir agenda</Link>
      </section>
      {error && <p className="message error">{error}</p>}
      <section className="summary-grid">
        <article><span>Turnos de hoy</span><strong>{isLoading ? '—' : todayAppointments.length}</strong><small>pacientes programados</small></article>
        <article><span>Por confirmar</span><strong>{isLoading ? '—' : pendingCount}</strong><small>solicitudes pendientes</small></article>
        <article><span>Próximos</span><strong>{isLoading ? '—' : upcomingCount}</strong><small>turnos activos</small></article>
      </section>
      <section className="content-section dentist-next">
        <div className="section-heading"><div><p className="eyebrow">Agenda de hoy</p><h2>Próximo paciente</h2></div><Link to="/dentista/agenda">Ver agenda completa →</Link></div>
        {isLoading && <p className="empty-state">Cargando agenda…</p>}
        {!isLoading && nextAppointment && <DentistAppointmentCard appointment={nextAppointment} compact />}
        {!isLoading && !nextAppointment && <div className="empty-state"><span className="empty-icon">✓</span><h3>No quedan pacientes para hoy</h3><p>Podés revisar las próximas citas desde tu agenda.</p></div>}
      </section>
    </main>
  )
}
