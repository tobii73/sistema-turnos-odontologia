import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function getHomeByRole(role) {
  if (role === 'dentist') return '/dentista'
  if (role === 'patient') return '/paciente'
  return '/login'
}

export function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) return <main className="route-status">Cargando sesión…</main>
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeByRole(user.role)} replace />
  }
  return children
}
