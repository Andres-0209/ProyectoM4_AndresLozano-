import type { DndContextProps, UniqueIdentifier } from '@dnd-kit/core'
import type { Task } from '../types/task'

export function getDragAccessibility(tasks: Task[]): DndContextProps['accessibility'] {
  const getTitle = (id: UniqueIdentifier) => tasks.find((task) => task.id === id)?.title

  return {
    screenReaderInstructions: {
      draggable:
        'Pulsa Espacio para tomar la tarea, muévela con las flechas y pulsa Espacio para soltarla. Escape cancela.',
    },
    announcements: {
      onDragStart: ({ active }) => `Tomaste ${getTitle(active.id)}.`,
      onDragOver: ({ over }) => (over ? `Sobre ${getTitle(over.id)}.` : undefined),
      onDragEnd: ({ active, over }) =>
        over
          ? `${getTitle(active.id)} ocupa el lugar de ${getTitle(over.id)}.`
          : `${getTitle(active.id)} vuelve a su lugar.`,
      onDragCancel: ({ active }) => `${getTitle(active.id)} vuelve a su lugar.`,
    },
  }
}
