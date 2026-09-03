export function FormField({ label, id, ...inputProps }) {
  return (
    <label className="form-field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} name={id} {...inputProps} />
    </label>
  )
}
