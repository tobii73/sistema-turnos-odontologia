export function SuccessMessage({ children }) {
  if (!children) return null
  return <p aria-live="polite" className="message success">{children}</p>
}
