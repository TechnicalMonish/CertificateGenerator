import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, KeyRound, LockKeyhole, User } from 'lucide-react'
import { adminLogin, type AdminSession } from '../lib/admin'

interface AdminLoginProps {
  session: AdminSession
  onSignedIn: (session: AdminSession) => void
}

export function AdminLogin({ session, onSignedIn }: AdminLoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSignedIn(await adminLogin(username.trim(), password))
      setPassword('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign-in could not be completed.')
    } finally {
      setBusy(false)
    }
  }

  if (!session.configured) {
    return (
      <div className="admin-login">
        <span className="admin-login__icon"><LockKeyhole size={22} /></span>
        <h2>Email delivery is turned off</h2>
        <p>This deployment has no administrator account. Downloads work for everyone. The owner can enable email by setting the administrator name, password hash, and session secret described in the self-hosting guide.</p>
      </div>
    )
  }

  return (
    <form className="admin-login" onSubmit={submit}>
      <span className="admin-login__icon"><LockKeyhole size={22} /></span>
      <h2>Administrator sign-in</h2>
      <p>Emailing certificates uses the owner’s mail account. Only the administrator can send. Everyone else can still generate and download.</p>
      {session.previewMode && <p className="admin-login__hint">Local preview credentials: <code>admin</code> / <code>preview-admin</code></p>}
      <label className="field">
        <span>Admin name</span>
        <span className="field__control"><User size={17} /><input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></span>
      </label>
      <label className="field">
        <span>Password</span>
        <span className="field__control"><KeyRound size={17} /><input autoComplete="current-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} required /><button className="field__reveal" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button--primary button--wide" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in as administrator'}</button>
    </form>
  )
}
