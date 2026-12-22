import { useEffect, useRef } from 'react'
import { LogOut, Mail, ShieldCheck, X } from 'lucide-react'
import type { AdminController } from '../hooks/useAdminSession'
import { AdminLogin } from './AdminLogin'

interface AdminDialogProps {
  open: boolean
  admin: AdminController
  onClose: () => void
}

export function AdminDialog({ open, admin, onClose }: AdminDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const { session, error, setSession, signOut } = admin

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog className="admin-dialog" ref={ref} onCancel={(event) => { event.preventDefault(); onClose() }} onClose={onClose}>
      <button className="icon-button admin-dialog__close" type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
      {error ? (
        <div className="admin-login"><h2>Administrator access</h2><p className="inline-error" role="alert">{error}</p></div>
      ) : !session ? (
        <p className="admin-checking">Checking administrator access…</p>
      ) : session.authenticated ? (
        <div className="admin-login">
          <span className="admin-login__icon"><ShieldCheck size={22} /></span>
          <h2>You are signed in</h2>
          <p>Signed in as <strong>{session.username}</strong>. To email certificates, finish the workflow and open <strong>Generate → Email participants · admin</strong>.</p>
          <div className="admin-dialog__actions">
            <button className="button button--primary" type="button" onClick={onClose}><Mail size={17} /> Continue</button>
            <button className="button button--secondary" type="button" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button>
          </div>
        </div>
      ) : (
        <AdminLogin session={session} onSignedIn={setSession} />
      )}
    </dialog>
  )
}
