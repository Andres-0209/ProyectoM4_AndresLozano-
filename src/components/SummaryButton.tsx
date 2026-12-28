import { useState } from 'react'
import { sendSummary } from '../services/emailService'
import type { Task } from '../types/task'

type Status = 'idle' | 'loading' | 'success' | 'error'

export function SummaryButton({ tasks }: { tasks: Task[] }) {
  const [status, setStatus] = useState<Status>('idle')

  async function handleClick() {
    setStatus('loading')
    try {
      await sendSummary(tasks)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="summary">
      <button
        type="button"
        disabled={status === 'loading' || tasks.length === 0}
        onClick={handleClick}
      >
        {status === 'loading' ? 'Enviando...' : 'Enviar resumen por correo'}
      </button>
      {status === 'success' && (
        <p role="status">Resumen enviado. Si no lo ves, revisa la carpeta de spam.</p>
      )}
      {status === 'error' && (
        <p className="error" role="alert">No se pudo enviar el resumen. Inténtalo de nuevo.</p>
      )}
    </div>
  )
}
