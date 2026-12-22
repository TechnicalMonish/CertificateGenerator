import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import type { Notice } from '../types'

interface NoticeRegionProps {
  notices: Notice[]
  onDismiss: (id: number) => void
}

const icons = {
  success: CheckCircle2,
  error: CircleAlert,
  info: Info,
}

export function NoticeRegion({ notices, onDismiss }: NoticeRegionProps) {
  return (
    <div className="notice-region" aria-live="polite" aria-atomic="false">
      {notices.map((notice) => {
        const Icon = icons[notice.tone]
        return (
          <div className={`notice notice--${notice.tone}`} key={notice.id} role={notice.tone === 'error' ? 'alert' : 'status'}>
            <Icon size={19} />
            <span>{notice.message}</span>
            <button type="button" onClick={() => onDismiss(notice.id)} aria-label="Dismiss message"><X size={16} /></button>
          </div>
        )
      })}
    </div>
  )
}
