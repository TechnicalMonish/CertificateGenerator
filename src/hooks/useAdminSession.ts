import { useCallback, useEffect, useState } from 'react'
import { adminLogout, fetchAdminSession, type AdminSession } from '../lib/admin'

export function useAdminSession() {
  const [session, setSession] = useState<AdminSession | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void fetchAdminSession()
      .then((result) => { if (active) setSession(result) })
      .catch((caught: unknown) => { if (active) setError(caught instanceof Error ? caught.message : 'The administrator service is unavailable.') })
    return () => { active = false }
  }, [])

  const signOut = useCallback(async () => {
    await adminLogout()
    setSession((current) => current ? { ...current, authenticated: false, username: undefined } : current)
  }, [])

  return { session, error, setSession, signOut }
}

export type AdminController = ReturnType<typeof useAdminSession>
