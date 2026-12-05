/**
 * Etiket + input + hata mesajı üçlüsü. Tekrar eden form kodunu tek bileşende toplar.
 * Kalan tüm props (...inputProps) doğrudan <input>'a aktarılır (type, value, onChange, required...).
 */
export default function FormField({ label, name, error, hint, ...inputProps }) {
  const id = `field-${name}`
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} aria-invalid={Boolean(error)} {...inputProps} />
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </div>
  )
}

/** select / textarea gibi farklı kontroller için etiket + hata sarmalayıcısı */
export function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </div>
  )
}
