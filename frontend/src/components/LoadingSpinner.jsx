export function LoadingSpinner({ label = 'Cargando…' }) {
  return <div aria-live="polite" className="loading-state"><span aria-hidden="true" className="spinner" />{label}</div>
}
