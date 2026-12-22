import { useEffect, useRef } from 'react'
import { RotateCcw, X } from 'lucide-react'

interface ResetDialogProps {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ResetDialog({ open, onCancel, onConfirm }: ResetDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog className="reset-dialog" ref={ref} onCancel={(event) => { event.preventDefault(); onCancel() }} onClose={onCancel}>
      <button className="icon-button reset-dialog__close" type="button" onClick={onCancel} aria-label="Close"><X size={18} /></button>
      <span className="reset-dialog__icon"><RotateCcw size={24} /></span>
      <h2>Start a new certificate batch?</h2>
      <p>The uploaded template, workbook, name placement, and any generated download in this tab will be cleared.</p>
      <div className="reset-dialog__actions"><button className="button button--secondary" type="button" onClick={onCancel}>Keep this batch</button><button className="button button--danger" type="button" onClick={onConfirm}>Clear and start over</button></div>
    </dialog>
  )
}
