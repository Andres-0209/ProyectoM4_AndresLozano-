import type { Priority, TaskFilter } from '../types/task'

export const PRIORITIES: Priority[] = ['high', 'medium', 'low']

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
}

export const FILTERS: TaskFilter[] = ['all', 'pending', 'completed']

export const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'Todas',
  pending: 'Pendientes',
  completed: 'Completadas',
}
