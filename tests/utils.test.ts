import { describe, expect, it } from 'vitest'
import { buildSummaryText, parseTasks } from '../api/_lib/summary'
import type { TaskFormValues } from '../src/types/task'
import { validateAuthForm, validateTaskForm } from '../src/utils/validators'

const values: TaskFormValues = { title: 'Pan', description: '', priority: 'low', dueDate: null }

describe('validateTaskForm', () => {
  it('rechaza un título que solo tiene espacios', () => {
    expect(validateTaskForm({ ...values, title: '   ' })).toBe('El título es obligatorio.')
  })

  it('acepta 100 caracteres y rechaza 101', () => {
    expect(validateTaskForm({ ...values, title: 'a'.repeat(100) })).toBeNull()
    expect(validateTaskForm({ ...values, title: 'a'.repeat(101) })).not.toBeNull()
  })

  it('rechaza una fecha con un formato incorrecto', () => {
    expect(validateTaskForm({ ...values, dueDate: '2026-12-31' })).toBeNull()
    expect(validateTaskForm({ ...values, dueDate: '12026-12-31' })).not.toBeNull()
  })
})

describe('validateAuthForm', () => {
  it('rechaza un correo mal escrito y una contraseña corta', () => {
    expect(validateAuthForm({ email: 'ana', password: '123456' })).not.toBeNull()
    expect(validateAuthForm({ email: 'ana@correo.com', password: '123' })).not.toBeNull()
  })

  it('acepta datos válidos', () => {
    expect(validateAuthForm({ email: 'ana@correo.com', password: '123456' })).toBeNull()
  })
})

describe('resumen del email', () => {
  it('rechaza datos con un formato incorrecto', () => {
    expect(parseTasks(null)).toBeNull()
    expect(parseTasks({ tasks: [] })).toBeNull()
    expect(parseTasks({ tasks: [{ title: '', completed: true }] })).toBeNull()
    expect(parseTasks({ tasks: [{ title: 'Pan', completed: 'sí' }] })).toBeNull()
  })

  it('cuenta las tareas completadas', () => {
    const text = buildSummaryText([
      { title: 'Lavar ropa', completed: true },
      { title: 'Preparar la cena', completed: false },
    ])
    expect(text).toContain('Completadas: 1 de 2')
    expect(text).toContain('[x] Lavar ropa')
    expect(text).toContain('[ ] Preparar la cena')
  })
})
