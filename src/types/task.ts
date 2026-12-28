export type Priority = 'high' | 'medium' | 'low'

export type TaskFilter = 'all' | 'pending' | 'completed'

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: Priority
  dueDate: string | null
  position: number | null
  userId: string
  createdAt: Date
}

export type TaskFormValues = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>

export type TaskPlacement = Pick<Task, 'id' | 'priority' | 'position'>
