import type { Task, TaskFilter } from '../types/task'
import { FILTER_LABELS, FILTERS } from '../utils/labels'
import { filterTasks } from '../utils/taskOrder'

interface TaskFiltersProps {
  tasks: Task[]
  value: TaskFilter
  onChange: (filter: TaskFilter) => void
}

export function TaskFilters({ tasks, value, onChange }: TaskFiltersProps) {
  return (
    <div className="filters" role="group" aria-label="Filtrar tareas">
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === value}
          onClick={() => onChange(filter)}
        >
          {FILTER_LABELS[filter]} ({filterTasks(tasks, filter).length})
        </button>
      ))}
    </div>
  )
}
