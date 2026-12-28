import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { registerUser } from '../services/authService'

export function RegisterPage() {
  return (
    <AuthForm
      title="Crear cuenta"
      submitLabel="Registrarme"
      passwordAutoComplete="new-password"
      confirmPassword
      onSubmit={registerUser}
    >
      <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </AuthForm>
  )
}
