import { useState } from 'react'
import { deleteTask, setTaskCompleted, updateTask } from '../services/taskService'
import type { Task, TaskFormValues } from '../types/task'
import { TaskForm } from './TaskForm'

export function TaskItem({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleUpdate(values: TaskFormValues) {
    await updateTask(task.id, values)
    setEditing(false)
  }

  async function handleToggle() {
    setError(null)
    try {
      await setTaskCompleted(task.id, !task.completed)
    } catch {
      setError('No se pudo actualizar la tarea.')
    }
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar "${task.title}"?`)) return
    setError(null)
    try {
      await deleteTask(task.id)
    } catch {
      setError('No se pudo eliminar la tarea.')
    }
  }

  if (editing) {
    return (
      <li className="task">
        <TaskForm
          initialValues={task}
          submitLabel="Guardar"
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className={task.completed ? 'task completed' : 'task'}>
      <label className="task-title">
        <input type="checkbox" checked={task.completed} onChange={handleToggle} />
        <span>{task.title}</span>
      </label>
      {task.description && <p className="task-description">{task.description}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="secondary" onClick={() => setEditing(true)}>
          Editar
        </button>
        <button type="button" className="danger" onClick={handleDelete}>
          Eliminar
        </button>
      </div>
    </li>
  )
}
