/// <reference types="node" />
import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2'
import { buildSummaryText, parseTasks } from './_lib/summary.js'

function getEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Falta la variable ${name}`)
  return value
}

async function getUserEmail(request: Request): Promise<string | null> {
  const idToken = request.headers.get('authorization')?.replace('Bearer ', '')
  if (!idToken) return null

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${getEnv('VITE_FIREBASE_API_KEY')}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  )
  if (!response.ok) return null
  const data = (await response.json()) as { users?: { email?: string }[] }
  return data.users?.[0]?.email ?? null
}

export async function POST(request: Request): Promise<Response> {
  try {
    const email = await getUserEmail(request)
    if (!email) return Response.json({ error: 'Sesión no válida.' }, { status: 401 })

    const tasks = parseTasks(await request.json().catch(() => null))
    if (!tasks) return Response.json({ error: 'Datos no válidos.' }, { status: 400 })

    const client = new SESv2Client({
      region: getEnv('SES_REGION'),
      credentials: {
        accessKeyId: getEnv('SES_ACCESS_KEY_ID'),
        secretAccessKey: getEnv('SES_SECRET_ACCESS_KEY'),
      },
    })
    await client.send(
      new SendEmailCommand({
        FromEmailAddress: getEnv('SES_FROM_EMAIL'),
        Destination: { ToAddresses: [email] },
        Content: {
          Simple: {
            Subject: { Data: 'Resumen de tus tareas' },
            Body: { Text: { Data: buildSummaryText(tasks) } },
          },
        },
      }),
    )
    return Response.json({ ok: true })
  } catch (error) {
    console.error('Error al enviar el resumen:', error)
    return Response.json({ error: 'No se pudo enviar el correo.' }, { status: 500 })
  }
}
