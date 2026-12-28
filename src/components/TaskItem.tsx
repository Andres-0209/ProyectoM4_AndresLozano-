import { useState, type CSSProperties } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { deleteTask, setTaskCompleted, updateTask } from '../services/taskService'
import type { Task, TaskFormValues } from '../types/task'
import { formatDueDate, getToday } from '../utils/dates'
import { PRIORITY_LABELS } from '../utils/labels'
import { TaskForm } from './TaskForm'

interface TaskItemProps {
  task: Task
  column: number
}

interface PyramidStyle extends CSSProperties {
  '--column': number
}

export function TaskItem({ task, column }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({ id: task.id, disabled: task.completed || editing })

  const style: PyramidStyle = {
    '--column': column,
    transform: CSS.Translate.toString(transform),
    transition,
  }
  const isOverdue = !task.completed && task.dueDate !== null && task.dueDate < getToday()
  const className = [
    'task',
    `priority-${task.priority}`,
    task.completed && 'completed',
    isDragging && 'dragging',
    isOver && !isDragging && 'drop-target',
  ].filter(Boolean).join(' ')

  async function handleUpdate(values: TaskFormValues) {
    await updateTask(task, values)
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
      <li ref={setNodeRef} className="task editing" style={style}>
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
    <li ref={setNodeRef} className={className} style={style}>
      <div className="task-meta">
        <span className="task-priority">{PRIORITY_LABELS[task.priority]}</span>
        {task.dueDate && (
          <span className={isOverdue ? 'overdue' : undefined}>
            {isOverdue ? 'Venció' : 'Vence'} el {formatDueDate(task.dueDate)}
          </span>
        )}
        {!task.completed && (
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="drag-handle"
            {...attributes}
            {...listeners}
            aria-label={`Mover ${task.title}`}
          >
            <span aria-hidden="true">⠿</span>
          </button>
        )}
      </div>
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
