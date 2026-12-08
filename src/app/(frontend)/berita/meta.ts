import { headers } from 'next/headers'

/** Absolute origin for og:image URLs (NEXT_PUBLIC_SERVER_URL when set, else the request host). */
export async function siteBase(): Promise<URL> {
  const env = process.env.NEXT_PUBLIC_SERVER_URL
  if (env) return new URL(env)
  const h = await headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return new URL(`${proto}://${host}`)
}
