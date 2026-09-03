import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return <main className="route-status">Cargando sesión…</main>
  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'dentist' ? '/dentista' : '/paciente'} replace />
  }
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}
