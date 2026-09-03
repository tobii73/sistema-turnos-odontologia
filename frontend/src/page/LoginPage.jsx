import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/getErrorMessage'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    const form = new FormData(event.currentTarget)
    try {
      const user = await login({ email: form.get('email'), password: form.get('password') })
      navigate(user.role === 'dentist' ? '/dentista' : '/paciente', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>Iniciar sesión</h2>
      <p className="muted">Ingresá con el email asociado a tu cuenta.</p>
      {location.state?.registered && <p className="message success">Cuenta creada. Ya podés iniciar sesión.</p>}
      {error && <p className="message error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <FormField label="Email" id="email" type="email" autoComplete="email" required />
        <FormField label="Contraseña" id="password" type="password" autoComplete="current-password" required />
        <button className="primary-button" disabled={isLoading} type="submit">
          {isLoading ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <p className="auth-link">¿No tenés cuenta? <Link to="/register">Registrate</Link></p>
    </div>
  )
}
