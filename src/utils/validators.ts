import type { AuthFormValues } from '../types/auth'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateAuthForm(values: AuthFormValues): string | null {
    if (!EMAIL_PATTERN.test(values.email.trim())) {
        return 'Escribe un correo electronico valido'
    }

    if (values.password.trim().length < 6) {
        return 'La contraseña debe tener al menos 6 caracteres'
    }

    return null
}