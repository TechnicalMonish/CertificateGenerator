import { LockKeyhole, RotateCcw, ShieldCheck } from 'lucide-react'
import { MosaicMark } from './MosaicMark'

interface AppHeaderProps {
  adminName: string | null
  onAdmin: () => void
  onReset: () => void
}

export function AppHeader({ adminName, onAdmin, onReset }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-brand"><MosaicMark /><span>CertForge</span><small>Free batch certificate generator</small></div>
      <div className="app-header__actions">
        <span className="privacy-badge"><ShieldCheck size={15} /> Files stay in your browser</span>
        <button className="header-action" type="button" onClick={onReset}><RotateCcw size={16} /> Start over</button>
        <button className={adminName ? 'admin-button admin-button--active' : 'admin-button'} type="button" onClick={onAdmin}><LockKeyhole size={15} /> {adminName ? `Admin · ${adminName}` : 'Admin login'}</button>
      </div>
    </header>
  )
}
