import type { TaskFormValues } from '../types/task'
import type { AuthFormValues } from '../types/auth'
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateAuthForm(values: AuthFormValues): string | null {
    if (!EMAIL_PATTERN.test(values.email.trim())) {
        return 'Escribe un correo electronico valido'
    }

    if (values.password.trim().length < 6) {
        return 'La contraseña debe tener al menos 6 caracteres'
    }

    return null
}

export function validateTaskForm(values: TaskFormValues): string | null {
  const title = values.title.trim()
  if (!title) return 'El título es obligatorio.'
  if (title.length > 100) return 'El título no puede superar los 100 caracteres.'
  if (values.description.trim().length > 500) {
    return 'La descripción no puede superar los 500 caracteres.'
  }
  if (values.dueDate && !DATE_PATTERN.test(values.dueDate)) {
    return 'La fecha de vencimiento no es válida.'
  }
  return null
}
