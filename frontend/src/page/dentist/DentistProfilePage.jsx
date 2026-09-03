import { useEffect, useRef, useState } from 'react'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { SuccessMessage } from '../../components/SuccessMessage'
import { useAuth } from '../../hooks/useAuth'
import { getMyDentistProfileRequest, updateMyDentistProfileRequest } from '../../services/dentistService'
import { getErrorMessage } from '../../utils/getErrorMessage'

export function DentistProfilePage() {
  const { accessToken, user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [specialty, setSpecialty] = useState('')
  const [biography, setBiography] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const submitLock = useRef(false)

  useEffect(() => {
    let cancelled = false
    getMyDentistProfileRequest(accessToken)
      .then((data) => {
        if (cancelled) return
        setProfile(data)
        setSpecialty(data.specialty)
        setBiography(data.biography ?? '')
      })
      .catch((requestError) => { if (!cancelled) setError(getErrorMessage(requestError)) })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [accessToken])

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitLock.current) return
    submitLock.current = true
    setIsWorking(true)
    setError('')
    setSuccess('')
    try {
      const updated = await updateMyDentistProfileRequest({ specialty, biography: biography || null }, accessToken)
      setProfile(updated)
      setSuccess('Tu perfil profesional fue actualizado.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      submitLock.current = false
      setIsWorking(false)
    }
  }

  return (
    <main className="patient-main">
      <section className="page-heading"><div><p className="eyebrow">Información profesional</p><h1>Mi perfil</h1><p>Esta información ayuda a los pacientes a elegir un profesional.</p></div></section>
      {isLoading && <LoadingSpinner label="Cargando perfil…" />}
      {error && <p className="message error">{error}</p>}
      <SuccessMessage>{success}</SuccessMessage>
      {profile && <section className="profile-card">
        <div className="profile-identity"><span>{user.full_name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div><h2>{user.full_name}</h2><p>{user.email}</p></div></div>
        <form onSubmit={handleSubmit}>
          <label className="form-field" htmlFor="license"><span>Matrícula</span><input disabled id="license" readOnly value={profile.license_number} /></label>
          <label className="form-field" htmlFor="specialty"><span>Especialidad</span><input id="specialty" maxLength="100" minLength="2" onChange={(event) => setSpecialty(event.target.value)} required value={specialty} /></label>
          <label className="form-field" htmlFor="biography"><span>Biografía</span><textarea id="biography" maxLength="2000" onChange={(event) => setBiography(event.target.value)} placeholder="Contá brevemente tu experiencia y enfoque profesional." value={biography} /></label>
          <button className="primary-button profile-save" disabled={isWorking} type="submit">{isWorking ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>
      </section>}
    </main>
  )
}
