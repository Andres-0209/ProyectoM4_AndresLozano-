import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SummaryButton } from '../src/components/SummaryButton'
import { TaskForm } from '../src/components/TaskForm'
import { TaskList } from '../src/components/TaskList'
import { sendSummary } from '../src/services/emailService'
import { deleteTask, setTaskCompleted } from '../src/services/taskService'
import type { Task } from '../src/types/task'

vi.mock('../src/services/taskService')
vi.mock('../src/services/emailService')

const task: Task = {
  id: 'tarea-1',
  title: 'Lavar ropa',
  description: 'Primero la blanca',
  completed: false,
  userId: 'usuario-1',
  createdAt: new Date('2026-12-28'),
}

describe('TaskForm', () => {
  it('muestra un error y no guarda si el título está vacío', async () => {
    const onSubmit = vi.fn()
    render(<TaskForm submitLabel="Agregar" onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(screen.getByRole('alert').textContent).toBe('El título es obligatorio.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envía los datos y limpia el formulario', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TaskForm submitLabel="Agregar" onSubmit={onSubmit} />)
    const title = screen.getByLabelText<HTMLInputElement>('Título')

    await userEvent.type(title, 'Comprar pan')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Comprar pan', description: '' })
    expect(title.value).toBe('')
  })

  it('conserva lo escrito si falla el guardado', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('sin conexión'))
    render(<TaskForm submitLabel="Agregar" onSubmit={onSubmit} />)
    const title = screen.getByLabelText<HTMLInputElement>('Título')

    await userEvent.type(title, 'Comprar pan')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(screen.getByRole('alert').textContent).toContain('No se pudo guardar')
    expect(title.value).toBe('Comprar pan')
  })
})

describe('TaskList', () => {
  it('avisa cuando no hay tareas', () => {
    render(<TaskList tasks={[]} />)
    expect(screen.getByText(/Aún no tienes tareas/)).toBeTruthy()
  })

  it('marca una tarea como completada', async () => {
    render(<TaskList tasks={[task]} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Lavar ropa' }))
    expect(setTaskCompleted).toHaveBeenCalledWith('tarea-1', true)
  })

  it('no elimina si se cancela la confirmación', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<TaskList tasks={[task]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(deleteTask).not.toHaveBeenCalled()
  })
})

describe('SummaryButton', () => {
  it('confirma el envío', async () => {
    render(<SummaryButton tasks={[task]} />)
    await userEvent.click(screen.getByRole('button'))
    expect(sendSummary).toHaveBeenCalledWith([task])
    expect(screen.getByRole('status').textContent).toContain('Resumen enviado')
  })

  it('muestra un error si falla la función serverless', async () => {
    vi.mocked(sendSummary).mockRejectedValue(new Error('Error 500'))
    render(<SummaryButton tasks={[task]} />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('alert').textContent).toContain('No se pudo enviar')
  })
})
