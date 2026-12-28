// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const send = vi.hoisted(() => vi.fn())
vi.mock('@aws-sdk/client-sesv2', () => ({
  SESv2Client: class {
    send = send
  },
  SendEmailCommand: class {
    input: unknown
    constructor(input: unknown) {
      this.input = input
    }
  },
}))

import { POST } from '../api/send-summary'

function createRequest(body: unknown, token?: string): Request {
  return new Request('http://localhost/api/send-summary', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(body),
  })
}

const validBody = { tasks: [{ title: 'Lavar ropa', completed: true }] }

beforeEach(() => {
  vi.stubEnv('VITE_FIREBASE_API_KEY', 'prueba')
  vi.stubEnv('SES_REGION', 'us-east-2')
  vi.stubEnv('SES_ACCESS_KEY_ID', 'prueba')
  vi.stubEnv('SES_SECRET_ACCESS_KEY', 'prueba')
  vi.stubEnv('SES_FROM_EMAIL', 'app@correo.com')
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ users: [{ email: 'ana@correo.com' }] })),
  )
})

describe('POST /api/send-summary', () => {
  it('responde 401 si no hay sesión', async () => {
    const response = await POST(createRequest(validBody))
    expect(response.status).toBe(401)
    expect(send).not.toHaveBeenCalled()
  })

  it('responde 400 si los datos no son válidos', async () => {
    const response = await POST(createRequest({ tasks: [] }, 'token'))
    expect(response.status).toBe(400)
    expect(send).not.toHaveBeenCalled()
  })

  it('envía el resumen al correo de la sesión', async () => {
    const response = await POST(createRequest(validBody, 'token'))
    expect(response.status).toBe(200)
    expect(send.mock.calls[0][0].input.Destination.ToAddresses).toEqual(['ana@correo.com'])
  })

  it('responde 500 si falla AWS SES', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    send.mockRejectedValue(new Error('SES no disponible'))
    const response = await POST(createRequest(validBody, 'token'))
    expect(response.status).toBe(500)
  })
})
