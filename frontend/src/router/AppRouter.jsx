import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnlyRoute } from '../components/PublicOnlyRoute'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { useAuth } from '../hooks/useAuth'
import { AuthLayout } from '../layouts/AuthLayout'
import { PatientLayout } from '../layouts/PatientLayout'
import { DentistLayout } from '../layouts/DentistLayout'
import { DentistAgendaPage } from '../page/dentist/DentistAgendaPage'
import { DentistAvailabilityPage } from '../page/dentist/DentistAvailabilityPage'
import { DentistProfilePage } from '../page/dentist/DentistProfilePage'
import { DentistHomePage } from '../page/dentist/DentistHomePage'
import { LoginPage } from '../page/LoginPage'
import { PatientHomePage } from '../page/patient/PatientHomePage'
import { PatientAppointmentsPage } from '../page/patient/PatientAppointmentsPage'
import { RegisterPage } from '../page/RegisterPage'

export function AppRouter() {
  const { isAuthenticated, isLoading, user } = useAuth()

  function homeRedirect() {
    if (isLoading) return <main className="route-status">Cargando sesión…</main>
    if (!isAuthenticated || !user) return <Navigate to="/login" replace />
    return <Navigate to={user.role === 'dentist' ? '/dentista' : '/paciente'} replace />
  }

  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>
      <Route path="/" element={homeRedirect()} />
      <Route path="/paciente" element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientLayout />
        </ProtectedRoute>
      }>
        <Route index element={<PatientHomePage />} />
        <Route path="turnos" element={<PatientAppointmentsPage />} />
      </Route>
      <Route path="/dentista" element={
        <ProtectedRoute allowedRoles={['dentist']}>
          <DentistLayout />
        </ProtectedRoute>
      }>
        <Route index element={<DentistHomePage />} />
        <Route path="agenda" element={<DentistAgendaPage />} />
        <Route path="disponibilidad" element={<DentistAvailabilityPage />} />
        <Route path="perfil" element={<DentistProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
