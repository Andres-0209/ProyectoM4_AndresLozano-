import type { Priority, Task, TaskFilter, TaskPlacement } from '../types/task'

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }
const LAST_POSITION = Number.MAX_SAFE_INTEGER
const LAST_DATE = '9999-12-31'

function compareTasks(a: Task, b: Task): number {
  return (
    Number(a.completed) - Number(b.completed) ||
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
    (a.position ?? LAST_POSITION) - (b.position ?? LAST_POSITION) ||
    (a.dueDate ?? LAST_DATE).localeCompare(b.dueDate ?? LAST_DATE) ||
    b.createdAt.getTime() - a.createdAt.getTime()
  )
}

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(compareTasks)
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === 'all') return tasks
  return tasks.filter((task) => task.completed === (filter === 'completed'))
}

export function moveTask(tasks: Task[], activeId: string, overId: string): TaskPlacement[] {
  const pending = tasks.filter((task) => !task.completed)
  const active = pending.find((task) => task.id === activeId)
  const targetIndex = pending.findIndex((task) => task.id === overId)
  if (!active || targetIndex === -1 || activeId === overId) return []

  const { priority } = pending[targetIndex]
  const reordered = pending.filter((task) => task.id !== activeId)
  reordered.splice(targetIndex, 0, { ...active, priority })

  return reordered
    .filter((task) => task.priority === priority)
    .map(({ id }, position) => ({ id, priority, position }))
}
