import { useState } from 'react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { saveTaskOrder } from '../services/taskService'
import type { Task } from '../types/task'
import { getDragAccessibility } from '../utils/dragMessages'
import { getPyramidColumn } from '../utils/pyramid'
import { moveTask } from '../utils/taskOrder'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  emptyMessage: string
}

const keepCardsInPlace = () => null

export function TaskList({ tasks, emptyMessage }: TaskListProps) {
  const [error, setError] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  async function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over) return
    const placements = moveTask(tasks, String(active.id), String(over.id))
    if (placements.length === 0) return
    setError(null)
    try {
      await saveTaskOrder(placements)
    } catch {
      setError('No se pudo guardar el nuevo orden.')
    }
  }

  if (tasks.length === 0) {
    return <p className="status">{emptyMessage}</p>
  }

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={getDragAccessibility(tasks)}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={tasks} strategy={keepCardsInPlace}>
          <ul className="pyramid">
            {tasks.map((task, index) => (
              <TaskItem
                key={task.id}
                task={task}
                column={getPyramidColumn(index, tasks.length)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </>
  )
}
