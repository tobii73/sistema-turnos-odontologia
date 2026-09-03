import { useCallback, useEffect, useState } from 'react'
import { listMyAppointmentsRequest } from '../services/appointmentService'
import { getErrorMessage } from '../utils/getErrorMessage'
import { useAuth } from './useAuth'

export function useAppointments() {
  const { accessToken } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      setAppointments(await listMyAppointmentsRequest(accessToken))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    let cancelled = false
    listMyAppointmentsRequest(accessToken)
      .then((data) => { if (!cancelled) setAppointments(data) })
      .catch((requestError) => { if (!cancelled) setError(getErrorMessage(requestError)) })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [accessToken])

  return { appointments, error, isLoading, reload }
}
