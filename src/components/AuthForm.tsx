import { useState, type FormEvent, type ReactNode } from 'react'
import type { AuthFormValues } from '../types/auth'
import { getAuthErrorMessage } from '../utils/authErrors'
import { validateAuthForm } from '../utils/validators'
import { FormField } from './FormField'
import { PasswordField } from './PasswordField'

interface AuthFormProps {
  title: string
  submitLabel: string
  passwordAutoComplete: 'current-password' | 'new-password'
  confirmPassword?: boolean
  onSubmit: (values: AuthFormValues) => Promise<void>
  children: ReactNode
}

export function AuthForm({
  title,
  submitLabel,
  passwordAutoComplete,
  confirmPassword = false,
  onSubmit,
  children,
}: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values: AuthFormValues = { email, password }
    const passwordsMatch = !confirmPassword || password === confirmation
    const validationError =
      validateAuthForm(values) ?? (passwordsMatch ? null : 'Las contraseñas no coinciden.')
    setError(validationError)
    if (validationError) return

    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1>{title}</h1>
        <FormField
          id="email"
          label="Correo"
          type="email"
          value={email}
          autoComplete="email"
          onChange={setEmail}
        />
        <PasswordField
          id="password"
          label="Contraseña"
          value={password}
          autoComplete={passwordAutoComplete}
          onChange={setPassword}
        />
        {confirmPassword && (
          <PasswordField
            id="password-confirmation"
            label="Confirmar contraseña"
            value={confirmation}
            autoComplete={passwordAutoComplete}
            onChange={setConfirmation}
          />
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Cargando...' : submitLabel}
        </button>
        {children}
      </form>
    </main>
  )
}
