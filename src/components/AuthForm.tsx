import { useState, type FormEvent, type ReactNode } from 'react'
import type { AuthFormValues } from '../types/auth'
import { getAuthErrorMessage } from '../utils/authErrors'
import { validateAuthForm } from '../utils/validators'
import { FormField } from './FormField'

interface AuthFormProps {
  title: string
  submitLabel: string
  passwordAutoComplete: 'current-password' | 'new-password'
  onSubmit: (values: AuthFormValues) => Promise<void>
  children: ReactNode
}

export function AuthForm({
  title,
  submitLabel,
  passwordAutoComplete,
  onSubmit,
  children,
}: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values: AuthFormValues = { email, password }
    const validationError = validateAuthForm(values)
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
        <FormField
          id="password"
          label="Contraseña"
          type="password"
          value={password}
          autoComplete={passwordAutoComplete}
          onChange={setPassword}
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Cargando...' : submitLabel}
        </button>
        {children}
      </form>
    </main>
  )
}