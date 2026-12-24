import { useState } from 'react'
import { TaskBoard } from '../components/TaskBoard'
import { useAuth } from '../hooks/useAuth'
import { logoutUser } from '../services/authService'

export function TasksPage() {
  const { user } = useAuth()
  const [error, setError] = useState<string | null>(null)

  async function handleLogout() {
    try {
      await logoutUser()
    } catch {
      setError('No se pudo cerrar la sesión.')
    }
  }

  return (
    <main className="tasks-page">
      <h1>Mis tareas</h1>
      <p>{user?.email}</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={handleLogout}>Cerrar sesión</button>
      {user && <TaskBoard userId={user.uid} />}
    </main>
  )
}