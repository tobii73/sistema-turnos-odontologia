import { Outlet } from 'react-router-dom'
import { PatientNavbar } from '../components/patient/PatientNavbar'
import { Footer } from '../components/Footer'

export function PatientLayout() {
  return (
    <div className="patient-app">
      <PatientNavbar />
      <Outlet />
      <Footer />
    </div>
  )
}
