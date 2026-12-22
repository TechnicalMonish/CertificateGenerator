import { RotateCcw, ShieldCheck } from 'lucide-react'
import { MosaicMark } from './MosaicMark'

interface AppHeaderProps {
  onReset: () => void
}

export function AppHeader({ onReset }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-brand"><MosaicMark /><span>CertForge</span><small>Free batch certificate generator</small></div>
      <div className="app-header__actions">
        <span className="privacy-badge"><ShieldCheck size={15} /> Files stay in your browser</span>
        <button className="header-action" type="button" onClick={onReset}><RotateCcw size={16} /> Start over</button>
      </div>
    </header>
  )
}
