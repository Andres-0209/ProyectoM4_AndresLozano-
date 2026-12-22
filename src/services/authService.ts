import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import type { AuthFormValues } from "../types/auth";
import { auth } from "./firebase";

export async function registerUser({
  email,
  password,
}: AuthFormValues): Promise<void> {
  await createUserWithEmailAndPassword(auth, email.trim(), password);
}

export async function loginUser({
  email,
  password,
}: AuthFormValues): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuth(
  onChange: (user: User | null) => void,
): () => void {
  return onAuthStateChanged(auth, onChange);
}
