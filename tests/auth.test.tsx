import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AuthForm } from '../src/components/AuthForm'

function renderForm(confirmPassword: boolean) {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  render(
    <AuthForm
      title="Acceso"
      submitLabel="Enviar"
      passwordAutoComplete="new-password"
      confirmPassword={confirmPassword}
      onSubmit={onSubmit}
    >
      {null}
    </AuthForm>,
  )
  return onSubmit
}

describe('AuthForm', () => {
  it('muestra y oculta la contraseña sin enviar el formulario', async () => {
    const onSubmit = renderForm(false)
    const password = screen.getByLabelText<HTMLInputElement>('Contraseña')
    expect(password.type).toBe('password')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(password.type).toBe('text')

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(password.type).toBe('password')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('solo registra si las dos contraseñas coinciden', async () => {
    const onSubmit = renderForm(true)
    const confirmation = screen.getByLabelText('Confirmar contraseña')
    await userEvent.type(screen.getByLabelText('Correo'), 'ana@correo.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreta1')
    await userEvent.type(confirmation, 'secreta2')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(screen.getByRole('alert').textContent).toBe('Las contraseñas no coinciden.')
    expect(onSubmit).not.toHaveBeenCalled()

    await userEvent.clear(confirmation)
    await userEvent.type(confirmation, 'secreta1')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(onSubmit).toHaveBeenCalledWith({ email: 'ana@correo.com', password: 'secreta1' })
  })
})
