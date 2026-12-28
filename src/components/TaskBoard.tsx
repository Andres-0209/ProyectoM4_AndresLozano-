import { useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import { createTask } from '../services/taskService'
import type { TaskFilter } from '../types/task'
import { filterTasks } from '../utils/taskOrder'
import { SummaryButton } from './SummaryButton'
import { TaskFilters } from './TaskFilters'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'

export function TaskBoard({ userId }: { userId: string }) {
  const { tasks, loading, error } = useTasks(userId)
  const [filter, setFilter] = useState<TaskFilter>('all')

  return (
    <>
      <TaskForm
        submitLabel="Agregar tarea"
        onSubmit={(values) => createTask(userId, values)}
      />
      {loading && <p className="status">Cargando tareas...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && (
        <>
          <div className="toolbar">
            <TaskFilters tasks={tasks} value={filter} onChange={setFilter} />
            <SummaryButton tasks={tasks} />
          </div>
          <TaskList
            tasks={filterTasks(tasks, filter)}
            emptyMessage={
              tasks.length === 0
                ? 'Aún no tienes tareas. Crea la primera.'
                : 'No hay tareas en este filtro.'
            }
          />
        </>
      )}
    </>
  )
}
