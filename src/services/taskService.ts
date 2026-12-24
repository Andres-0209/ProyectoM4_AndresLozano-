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
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import type { Task, TaskFormValues } from '../types/task'
import { db } from './firebase'

const tasksCollection = collection(db, 'tasks')

function toTask(snapshot: QueryDocumentSnapshot): Task {
  const data = snapshot.data({ serverTimestamps: 'estimate' })
  return {
    id: snapshot.id,
    title: data.title,
    description: data.description,
    completed: data.completed,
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
      const tasks = snapshot.docs.map(toTask)
      tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      onChange(tasks)
    },
    onError,
  )
}

export async function createTask(userId: string, values: TaskFormValues): Promise<void> {
  await addDoc(tasksCollection, {
    title: values.title.trim(),
    description: values.description.trim(),
    completed: false,
    userId,
    createdAt: serverTimestamp(),
  })
}

export async function updateTask(taskId: string, values: TaskFormValues): Promise<void> {
  await updateDoc(doc(tasksCollection, taskId), {
    title: values.title.trim(),
    description: values.description.trim(),
  })
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<void> {
  await updateDoc(doc(tasksCollection, taskId), { completed })
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(tasksCollection, taskId))
}