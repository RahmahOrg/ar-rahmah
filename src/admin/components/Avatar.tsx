'use client'
import React from 'react'
import { initials, useProfile } from './useProfile'

/** Top-right account button: the profile photo, or the initials on navy (admin.avatar in payload.config.ts). */
export function Avatar() {
  const { user, photoUrl } = useProfile()
  return photoUrl ? (
    <img className="ar-avatar" src={photoUrl} alt="" width={32} height={32} />
  ) : (
    <span className="ar-avatar ar-avatar--initials" aria-hidden="true">
      {initials(user)}
    </span>
  )
}

export default Avatar
