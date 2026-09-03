import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/getErrorMessage'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const password = form.get('password')
    if (password !== form.get('confirmPassword')) {
      setError('Las contraseñas no coinciden')
      return
    }
    setIsLoading(true)
    try {
      await register({ fullName: form.get('fullName'), email: form.get('email'), password })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>Crear cuenta</h2>
      <p className="muted">Registrate como paciente para reservar tus turnos.</p>
      {error && <p className="message error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <FormField label="Nombre completo" id="fullName" autoComplete="name" minLength="2" required />
        <FormField label="Email" id="email" type="email" autoComplete="email" required />
        <FormField label="Contraseña" id="password" type="password" autoComplete="new-password" minLength="8" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}" title="Debe incluir mayúscula, minúscula y número" required />
        <FormField label="Confirmar contraseña" id="confirmPassword" type="password" autoComplete="new-password" required />
        <button className="primary-button" disabled={isLoading} type="submit">
          {isLoading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="auth-link">¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
    </div>
  )
}
