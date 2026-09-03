import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { NotificationBell } from '../NotificationBell'
import { LogoutButton } from '../LogoutButton'
import logo from '../../assets/sonrisas-logo.svg'

export function PatientNavbar() {
  const { user } = useAuth()
  return (
    <header className="patient-navbar">
      <NavLink aria-label="Sonrisas — Inicio" className="brand-link" to="/paciente"><img alt="Sonrisas" src={logo} /></NavLink>
      <nav aria-label="Navegación principal">
        <NavLink end to="/paciente">Inicio</NavLink>
        <NavLink to="/paciente/turnos">Mis turnos</NavLink>
      </nav>
      <div className="user-menu">
        <NotificationBell />
        <span>{user.full_name}</span>
        <LogoutButton />
      </div>
    </header>
  )
}
