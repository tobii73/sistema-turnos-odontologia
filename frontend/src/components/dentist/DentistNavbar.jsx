import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { NotificationBell } from '../NotificationBell'
import { LogoutButton } from '../LogoutButton'
import logo from '../../assets/sonrisas-logo.svg'

export function DentistNavbar() {
  const { user } = useAuth()
  return (
    <header className="patient-navbar dentist-navbar">
      <NavLink aria-label="Sonrisas — Resumen" className="brand-link" to="/dentista"><img alt="Sonrisas" src={logo} /></NavLink>
      <nav aria-label="Navegación del odontólogo">
        <NavLink end to="/dentista">Resumen</NavLink>
        <NavLink to="/dentista/agenda">Agenda</NavLink>
        <NavLink to="/dentista/disponibilidad">Disponibilidad</NavLink>
        <NavLink to="/dentista/perfil">Perfil</NavLink>
      </nav>
      <div className="user-menu">
        <NotificationBell />
        <span>{user.full_name}</span>
        <LogoutButton />
      </div>
    </header>
  )
}
