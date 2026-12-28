import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import type { Task, TaskFormValues, TaskPlacement } from '../types/task'
import { sortTasks } from '../utils/taskOrder'
import { db } from './firebase'

const tasksCollection = collection(db, 'tasks')

function toTask(snapshot: QueryDocumentSnapshot): Task {
  const data = snapshot.data({ serverTimestamps: 'estimate' })
  return {
    id: snapshot.id,
    title: data.title,
    description: data.description,
    completed: data.completed,
    priority: data.priority ?? 'medium',
    dueDate: data.dueDate ?? null,
    position: data.position ?? null,
    userId: data.userId,
    createdAt: data.createdAt.toDate(),
  }
}

export function subscribeToTasks(
  userId: string,
  onChange: (tasks: Task[]) => void,
  onError: () => void,
): () => void {
  const userTasks = query(tasksCollection, where('userId', '==', userId))
  return onSnapshot(
    userTasks,
    (snapshot) => {
      onChange(sortTasks(snapshot.docs.map(toTask)))
    },
    onError,
  )
}

export async function createTask(userId: string, values: TaskFormValues): Promise<void> {
  await addDoc(tasksCollection, {
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    dueDate: values.dueDate,
    position: null,
    completed: false,
    userId,
    createdAt: serverTimestamp(),
  })
}

export async function updateTask(task: Task, values: TaskFormValues): Promise<void> {
  const keepsPlace = values.priority === task.priority && values.dueDate === task.dueDate
  await updateDoc(doc(tasksCollection, task.id), {
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    dueDate: values.dueDate,
    position: keepsPlace ? task.position : null,
  })
}

export async function saveTaskOrder(placements: TaskPlacement[]): Promise<void> {
  const batch = writeBatch(db)
  placements.forEach(({ id, priority, position }) => {
    batch.update(doc(tasksCollection, id), { priority, position })
  })
  await batch.commit()
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<void> {
  await updateDoc(doc(tasksCollection, taskId), { completed })
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(tasksCollection, taskId))
}
