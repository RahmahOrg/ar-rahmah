'use client'
import { useAuth } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Photo = { url?: string | null; sizes?: { avatar?: { url?: string | null } } } | number | null | undefined
export type ProfileUser = { id?: number | string; name?: string | null; email?: string; role?: string; photo?: Photo }

export const ROLE_LABEL: Record<string, string> = { 'super-admin': 'Super Admin', admin: 'Admin', editor: 'Editor', penulis: 'Penulis' }

/** Initials for the avatar: "Ahmad Zaki" -> "AZ", else the first letter of the e-mail. */
export function initials(u?: ProfileUser | null): string {
  const n = (u?.name || '').trim()
  if (n) return n.split(/\s+/).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')
  return (u?.email?.[0] || '?').toUpperCase()
}

/** The logged-in user and the URL of their profile photo (loaded when the auth user only has its id). */
export function useProfile(): { user: ProfileUser | null; photoUrl: string | null } {
  const { user } = useAuth<ProfileUser>()
  const photo = user?.photo
  const direct = photo && typeof photo === 'object' ? photo.sizes?.avatar?.url || photo.url || null : null
  const id = typeof photo === 'number' ? photo : null
  const [fetched, setFetched] = useState<{ id: number; url: string | null } | null>(null)
  useEffect(() => {
    if (id == null) return
    let live = true
    fetch(`/api/profile-photos/${id}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live) setFetched({ id, url: d?.sizes?.avatar?.url || d?.url || null })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [id])
  const loaded = id != null && fetched?.id === id ? fetched.url : null
  return { user: user ?? null, photoUrl: direct || loaded }
}
