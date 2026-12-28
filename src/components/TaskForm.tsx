import { useId, useState, type FormEvent } from 'react'
import type { Priority, TaskFormValues } from '../types/task'
import { PRIORITIES, PRIORITY_LABELS } from '../utils/labels'
import { validateTaskForm } from '../utils/validators'
import { FormField } from './FormField'

const EMPTY_VALUES: TaskFormValues = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: null,
}

interface TaskFormProps {
  initialValues?: TaskFormValues
  submitLabel: string
  onSubmit: (values: TaskFormValues) => Promise<void>
  onCancel?: () => void
}

export function TaskForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId()
  const [title, setTitle] = useState(initialValues.title)
  const [description, setDescription] = useState(initialValues.description)
  const [priority, setPriority] = useState<Priority>(initialValues.priority)
  const [dueDate, setDueDate] = useState(initialValues.dueDate ?? '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values: TaskFormValues = { title, description, priority, dueDate: dueDate || null }
    const validationError = validateTaskForm(values)
    setError(validationError)
    if (validationError) return

    setSubmitting(true)
    try {
      await onSubmit(values)
      setTitle(initialValues.title)
      setDescription(initialValues.description)
      setPriority(initialValues.priority)
      setDueDate(initialValues.dueDate ?? '')
    } catch {
      setError('No se pudo guardar la tarea. Inténtalo de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <FormField
        id={`${id}-title`}
        label="Título"
        type="text"
        value={title}
        onChange={setTitle}
      />
      <div className="field">
        <label htmlFor={`${id}-priority`}>Prioridad</label>
        <select
          id={`${id}-priority`}
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
        >
          {PRIORITIES.map((option) => (
            <option key={option} value={option}>{PRIORITY_LABELS[option]}</option>
          ))}
        </select>
      </div>
      <FormField
        id={`${id}-due-date`}
        label="Vence (opcional)"
        type="date"
        value={dueDate}
        onChange={setDueDate}
      />
      <div className="field field-wide">
        <label htmlFor={`${id}-description`}>Descripción (opcional)</label>
        <textarea
          id={`${id}-description`}
          rows={2}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Guardando...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
