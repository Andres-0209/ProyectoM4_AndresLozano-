import type { Task } from '../types/task'
import { auth } from './firebase'

export async function sendSummary(tasks: Task[]): Promise<void> {
  const idToken = await auth.currentUser?.getIdToken()
  if (!idToken) throw new Error('No hay una sesión activa')

  const response = await fetch('/api/send-summary', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      tasks: tasks.map(({ title, completed }) => ({ title, completed })),
    }),
  })
  if (!response.ok) throw new Error(`Error ${response.status} al enviar el resumen`)
}
