import { useEffect } from 'react'

export function ConfirmDialog({ title, message, confirmLabel, tone = 'danger', isWorking, onCancel, onConfirm }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isWorking) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isWorking, onCancel])

  return (
    <div className="modal-backdrop confirm-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !isWorking && onCancel()} role="presentation">
      <section aria-labelledby="confirm-title" aria-modal="true" className="confirm-dialog" role="alertdialog">
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="secondary-button" disabled={isWorking} onClick={onCancel} type="button">Volver</button>
          <button className={`primary-button ${tone === 'danger' ? 'danger-button' : ''}`} disabled={isWorking} onClick={onConfirm} type="button">{isWorking ? 'Procesando…' : confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
