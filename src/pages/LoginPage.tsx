import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { loginUser } from '../services/authService'

export function LoginPage() {
  return (
    <AuthForm
      title="Iniciar sesión"
      submitLabel="Entrar"
      passwordAutoComplete="current-password"
      onSubmit={loginUser}
    >
      <p>¿No tienes cuenta? <Link to="/register">Regístrate</Link></p>
    </AuthForm>
  )
}