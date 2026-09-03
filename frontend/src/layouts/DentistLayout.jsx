import { Outlet } from 'react-router-dom'
import { DentistNavbar } from '../components/dentist/DentistNavbar'
import { Footer } from '../components/Footer'

export function DentistLayout() {
  return (
    <div className="patient-app dentist-app">
      <DentistNavbar />
      <Outlet />
      <Footer />
    </div>
  )
}
