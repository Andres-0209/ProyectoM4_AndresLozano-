export interface SummaryTask {
  title: string
  completed: boolean
}

const MAX_TASKS = 200

function isSummaryTask(value: unknown): value is SummaryTask {
  if (typeof value !== 'object' || value === null) return false
  if (!('title' in value) || !('completed' in value)) return false
  return (
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    value.title.length <= 100 &&
    typeof value.completed === 'boolean'
  )
}

export function parseTasks(body: unknown): SummaryTask[] | null {
  if (typeof body !== 'object' || body === null || !('tasks' in body)) return null
  const { tasks } = body
  if (!Array.isArray(tasks) || tasks.length === 0 || tasks.length > MAX_TASKS) return null
  return tasks.every(isSummaryTask) ? tasks : null
}

export function buildSummaryText(tasks: SummaryTask[]): string {
  const completed = tasks.filter((task) => task.completed).length
  const lines = tasks.map((task) => `${task.completed ? '[x]' : '[ ]'} ${task.title}`)
  return [
    'Resumen de tus tareas',
    `Completadas: ${completed} de ${tasks.length}`,
    '',
    ...lines,
  ].join('\n')
}
