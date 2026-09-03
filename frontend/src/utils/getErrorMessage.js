export function getErrorMessage(error) {
  const detail = error?.data?.detail
  if (Array.isArray(detail)) return detail.map((item) => item.msg).join('. ')
  return typeof detail === 'string' ? detail : error?.message ?? 'Ocurrió un error inesperado'
}
