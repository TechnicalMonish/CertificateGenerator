export interface AdminSession {
  authenticated: boolean
  username?: string
  configured: boolean
  previewMode: boolean
}

async function readJson<T>(response: Response): Promise<T & { error?: string }> {
  try {
    return await response.json() as T & { error?: string }
  } catch {
    return { error: 'The server returned an unreadable response.' } as T & { error?: string }
  }
}

export async function fetchAdminSession(): Promise<AdminSession> {
  const response = await fetch('/api/admin/session', { credentials: 'same-origin' })
  if (!response.ok) throw new Error('The administrator service is unavailable.')
  return response.json() as Promise<AdminSession>
}

export async function adminLogin(username: string, password: string): Promise<AdminSession> {
  const response = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const result = await readJson<AdminSession>(response)
  if (!response.ok) throw new Error(result.error || 'Sign-in could not be completed.')
  return result
}

export async function adminLogout(): Promise<void> {
  await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
}
