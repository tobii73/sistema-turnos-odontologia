import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import { useAuth } from '../hooks/useAuth'

export function LogoutButton() {
  const { logout } = useAuth()
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <>
      <button onClick={() => setIsConfirming(true)} type="button">Cerrar sesión</button>
      <Modal
        aria-labelledby="logout-modal-title"
        centered
        className="logout-modal"
        onHide={() => setIsConfirming(false)}
        show={isConfirming}
      >
        <Modal.Header closeButton>
          <Modal.Title id="logout-modal-title">¿Querés cerrar tu sesión?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Tendrás que ingresar nuevamente con tu email y contraseña para volver a acceder.
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setIsConfirming(false)} variant="outline-secondary">
            Volver
          </Button>
          <Button onClick={logout} variant="primary">
            Cerrar sesión
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
