import crypto from 'crypto'
import { cookies } from 'next/headers'

const SECRET = process.env.ADMIN_JWT_SECRET || 'fallback-secret-for-development-antigravity-sameer-portfolio'
export const SESSION_COOKIE = 'admin_session'

export function signToken(payload: any) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url')
  return `${header}.${body}.${signature}`
}

export function verifyToken(token: string) {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, body, signature] = parts
  const expectedSignature = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url')
  if (signature !== expectedSignature) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (payload.exp && Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}

export async function isAuthenticated() {
  const session = await getSession()
  return !!session
}
