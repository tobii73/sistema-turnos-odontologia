import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <p className="eyebrow">Clínica odontológica</p>
        <h1>Tu salud empieza con una sonrisa.</h1>
        <p>Gestioná tus turnos de forma rápida, simple y segura.</p>
      </section>
      <section className="auth-panel"><Outlet /></section>
    </main>
  )
}
