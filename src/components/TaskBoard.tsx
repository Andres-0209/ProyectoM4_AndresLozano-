import { useTasks } from '../hooks/useTasks'
import { createTask } from '../services/taskService'
import { SummaryButton } from './SummaryButton'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'

export function TaskBoard({ userId }: { userId: string }) {
  const { tasks, loading, error } = useTasks(userId)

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
          <SummaryButton tasks={tasks} />
          <TaskList tasks={tasks} />
        </>
      )}
    </>
  )
}
