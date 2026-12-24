import { useEffect, useState } from 'react'
import { subscribeToTasks } from '../services/taskService'
import type { Task } from '../types/task'

interface UseTasksResult {
  tasks: Task[]
  loading: boolean
  error: string | null
}

export function useTasks(userId: string): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToTasks(
      userId,
      (nextTasks) => {
        setTasks(nextTasks)
        setError(null)
        setLoading(false)
      },
      () => {
        setError('No se pudieron cargar las tareas. Recarga la página.')
        setLoading(false)
      },
    )
    return unsubscribe
  }, [userId])

  return { tasks, loading, error }
}