import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  createAvailabilityRequest,
  deleteAvailabilityRequest,
  getDentistAvailabilityRequest,
} from '../../services/dentistService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { SuccessMessage } from '../../components/SuccessMessage'

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export function DentistAvailabilityPage() {
  const { accessToken, user } = useAuth()
  const [blocks, setBlocks] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const [deletingBlock, setDeletingBlock] = useState(null)
  const [success, setSuccess] = useState('')
  const actionLock = useRef(false)

  const loadAvailability = useCallback(async () => {
    setError('')
    try {
      setBlocks(await getDentistAvailabilityRequest(user.id))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [user.id])

  useEffect(() => {
    let cancelled = false
    getDentistAvailabilityRequest(user.id)
      .then((data) => { if (!cancelled) setBlocks(data) })
      .catch((requestError) => { if (!cancelled) setError(getErrorMessage(requestError)) })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [user.id])

  const groupedBlocks = useMemo(() => DAYS.map((day, index) => ({
    day,
    blocks: blocks.filter((block) => block.day_of_week === index),
  })), [blocks])

  async function handleCreate(event) {
    event.preventDefault()
    if (actionLock.current) return
    actionLock.current = true
    const formElement = event.currentTarget
    setIsWorking(true)
    setError('')
    const form = new FormData(formElement)
    try {
      await createAvailabilityRequest({
        day_of_week: Number(form.get('day')),
        start_time: form.get('startTime'),
        end_time: form.get('endTime'),
      }, accessToken)
      formElement.reset()
      await loadAvailability()
      setSuccess('El bloque de atención fue agregado.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      actionLock.current = false
      setIsWorking(false)
    }
  }

  async function handleDelete() {
    if (actionLock.current) return
    actionLock.current = true
    setIsWorking(true)
    setError('')
    try {
      await deleteAvailabilityRequest(deletingBlock.id, accessToken)
      await loadAvailability()
      setDeletingBlock(null)
      setSuccess('El bloque de atención fue eliminado.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      actionLock.current = false
      setIsWorking(false)
    }
  }

  return (
    <main className="patient-main">
      <section className="page-heading"><div><p className="eyebrow">Configuración</p><h1>Disponibilidad</h1><p>Definí los bloques semanales que verán los pacientes al reservar.</p></div></section>
      {error && <p className="message error">{error}</p>}
      <SuccessMessage>{success}</SuccessMessage>
      <div className="availability-layout">
        <section className="availability-week">
          <h2>Semana habitual</h2>
          {isLoading ? <LoadingSpinner label="Cargando horarios…" /> : groupedBlocks.map(({ day, blocks: dayBlocks }) => (
            <div className="availability-day" key={day}>
              <strong>{day}</strong>
              <div>{dayBlocks.length ? dayBlocks.map((block) => <span className="availability-block" key={block.id}>{block.start_time.slice(0, 5)}–{block.end_time.slice(0, 5)} <button aria-label={`Eliminar horario del ${day}`} disabled={isWorking} onClick={() => setDeletingBlock({ ...block, day })} type="button">×</button></span>) : <span className="day-off">Sin atención</span>}</div>
            </div>
          ))}
        </section>
        <section className="availability-form-card">
          <h2>Agregar horario</h2>
          <p>Podés crear más de un bloque por día, siempre que no se superpongan.</p>
          <form onSubmit={handleCreate}>
            <label className="form-field" htmlFor="day"><span>Día</span><select id="day" name="day" required>{DAYS.map((day, index) => <option key={day} value={index}>{day}</option>)}</select></label>
            <div className="time-fields">
              <label className="form-field" htmlFor="startTime"><span>Desde</span><input id="startTime" name="startTime" required type="time" /></label>
              <label className="form-field" htmlFor="endTime"><span>Hasta</span><input id="endTime" name="endTime" required type="time" /></label>
            </div>
            <button className="primary-button" disabled={isWorking} type="submit">{isWorking ? 'Guardando…' : 'Agregar bloque'}</button>
          </form>
        </section>
      </div>
      {deletingBlock && <ConfirmDialog confirmLabel="Eliminar horario" isWorking={isWorking} message={`Se eliminará el bloque del ${deletingBlock.day}, de ${deletingBlock.start_time.slice(0, 5)} a ${deletingBlock.end_time.slice(0, 5)}.`} onCancel={() => setDeletingBlock(null)} onConfirm={handleDelete} title="¿Eliminar este horario?" />}
    </main>
  )
}
