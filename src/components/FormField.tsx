interface FormFieldProps {
  id: string
  label: string
  type: 'text' | 'email' | 'password' | 'date'
  value: string
  autoComplete?: string
  onChange: (value: string) => void
}

export function FormField({ id, label, type, value, autoComplete, onChange }: FormFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
