import { useMemo, useState } from 'react'
import { DentistAppointmentCard } from '../../components/dentist/DentistAppointmentCard'
import { useAppointments } from '../../hooks/useAppointments'

const filters = [
  ['today', 'Hoy'],
  ['week', 'Semana'],
  ['pending', 'Solicitudes'],
  ['upcoming', 'Próximos'],
  ['history', 'Historial'],
]

function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function isInWeek(date, reference) {
  const day = reference.getDay() || 7
  const start = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate() - day + 1)
  const end = new Date(start)
  end.setDate(start.getDate() + 7)
  return date >= start && date < end
}

function isSameLocalDay(first, second) {
  return first.getFullYear() === second.getFullYear()
    && first.getMonth() === second.getMonth()
    && first.getDate() === second.getDate()
}

export function DentistAgendaPage() {
  const { appointments, error, isLoading, reload } = useAppointments()
  const [filter, setFilter] = useState('today')
  const [selectedDate, setSelectedDate] = useState(localDateValue)
  const [search, setSearch] = useState('')
  const counts = useMemo(() => ({
    today: appointments.filter((appointment) => isSameLocalDay(new Date(appointment.starts_at), new Date(selectedDate + 'T12:00:00'))).length,
    week: appointments.filter((appointment) => isInWeek(new Date(appointment.starts_at), new Date(selectedDate + 'T12:00:00'))).length,
    pending: appointments.filter((appointment) => appointment.status === 'pending').length,
    upcoming: appointments.filter((appointment) => new Date(appointment.starts_at) > new Date() && ['pending', 'confirmed'].includes(appointment.status)).length,
    history: appointments.filter((appointment) => new Date(appointment.starts_at) <= new Date() || ['completed', 'cancelled', 'rejected'].includes(appointment.status)).length,
  }), [appointments, selectedDate])
  const visibleAppointments = useMemo(() => {
    const now = new Date()
    const referenceDate = new Date(selectedDate + 'T12:00:00')
    return appointments.filter((appointment) => {
      const startsAt = new Date(appointment.starts_at)
      if (!appointment.patient.full_name.toLowerCase().includes(search.trim().toLowerCase())) return false
      if (filter === 'today') return isSameLocalDay(startsAt, referenceDate)
      if (filter === 'week') return isInWeek(startsAt, referenceDate)
      if (filter === 'pending') return appointment.status === 'pending'
      if (filter === 'upcoming') return startsAt > now && ['pending', 'confirmed'].includes(appointment.status)
      return startsAt <= now || ['completed', 'cancelled', 'rejected'].includes(appointment.status)
    }).sort((first, second) => new Date(first.starts_at) - new Date(second.starts_at))
  }, [appointments, filter, search, selectedDate])

  return (
    <main className="patient-main">
      <section className="page-heading"><div><p className="eyebrow">Gestión clínica</p><h1>Agenda</h1><p>Administrá solicitudes, citas próximas e historial de pacientes.</p></div></section>
      <div className="agenda-toolbar">
        <label className="search-control"><span>Buscar paciente</span><input onChange={(event) => setSearch(event.target.value)} placeholder="Nombre del paciente" type="search" value={search} /></label>
        <label className="date-control"><span>Fecha de referencia</span><input onChange={(event) => setSelectedDate(event.target.value)} type="date" value={selectedDate} /></label>
      </div>
      <div className="filter-tabs" role="tablist">
        {filters.map(([value, label]) => <button aria-selected={filter === value} className={filter === value ? 'active' : ''} key={value} onClick={() => setFilter(value)} role="tab" type="button">{label} <span>{counts[value]}</span></button>)}
      </div>
      {error && <p className="message error">{error}</p>}
      {isLoading && <p className="empty-state">Cargando agenda…</p>}
      {!isLoading && visibleAppointments.length === 0 && <p className="empty-state">No hay turnos en esta sección.</p>}
      <div className="dentist-appointments-list">
        {visibleAppointments.map((appointment) => <DentistAppointmentCard appointment={appointment} key={appointment.id} onUpdated={reload} />)}
      </div>
    </main>
  )
}
