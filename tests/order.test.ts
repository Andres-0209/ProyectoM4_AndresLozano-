import { describe, expect, it } from 'vitest'
import type { Task } from '../src/types/task'
import { getPyramidColumn } from '../src/utils/pyramid'
import { moveTask, sortTasks } from '../src/utils/taskOrder'

function createTask(id: string, changes: Partial<Task> = {}): Task {
  return {
    id,
    title: id,
    description: '',
    completed: false,
    priority: 'medium',
    dueDate: null,
    position: null,
    userId: 'usuario-1',
    createdAt: new Date('2026-12-28'),
    ...changes,
  }
}

const getIds = (tasks: { id: string }[]) => tasks.map((task) => task.id)

describe('sortTasks', () => {
  it('pone primero la prioridad alta y al final las completadas', () => {
    const tasks = [
      createTask('completada', { priority: 'high', completed: true }),
      createTask('baja', { priority: 'low' }),
      createTask('alta', { priority: 'high' }),
    ]
    expect(getIds(sortTasks(tasks))).toEqual(['alta', 'baja', 'completada'])
  })

  it('con la misma prioridad ordena por posición y luego por fecha', () => {
    const tasks = [
      createTask('sin-fecha'),
      createTask('enero', { dueDate: '2027-01-04' }),
      createTask('diciembre', { dueDate: '2026-12-30' }),
      createTask('movida', { position: 0 }),
    ]
    expect(getIds(sortTasks(tasks))).toEqual(['movida', 'diciembre', 'enero', 'sin-fecha'])
  })
})

describe('moveTask', () => {
  const tasks = [
    createTask('a', { priority: 'high' }),
    createTask('b', { priority: 'high' }),
    createTask('c', { priority: 'low' }),
    createTask('d', { priority: 'low', completed: true }),
  ]

  it('al subir a la punta toma su prioridad', () => {
    expect(moveTask(tasks, 'c', 'a')).toEqual([
      { id: 'c', priority: 'high', position: 0 },
      { id: 'a', priority: 'high', position: 1 },
      { id: 'b', priority: 'high', position: 2 },
    ])
  })

  it('al bajar ocupa el lugar de la tarea de destino', () => {
    expect(moveTask(tasks, 'a', 'c')).toEqual([
      { id: 'c', priority: 'low', position: 0 },
      { id: 'a', priority: 'low', position: 1 },
    ])
  })

  it('no cambia nada con el mismo destino o una completada', () => {
    expect(moveTask(tasks, 'a', 'a')).toEqual([])
    expect(moveTask(tasks, 'a', 'd')).toEqual([])
  })
})

describe('getPyramidColumn', () => {
  it('centra filas de 1, 2, 3 y 4 tarjetas', () => {
    const columns = Array.from({ length: 10 }, (_, index) => getPyramidColumn(index, 10))
    expect(columns).toEqual([4, 3, 5, 2, 4, 6, 1, 3, 5, 7])
  })

  it('centra la última fila si queda incompleta', () => {
    expect(getPyramidColumn(3, 4)).toBe(4)
  })
})
