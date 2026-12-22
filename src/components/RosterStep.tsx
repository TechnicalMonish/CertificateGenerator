import { useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleAlert, FileSpreadsheet, Mail, RefreshCw, Rows3, ShieldCheck, TableProperties } from 'lucide-react'
import type { RosterWorkbook } from '../types'
import { formatBytes } from '../lib/format'
import { FileDropzone } from './FileDropzone'

interface RosterStepProps {
  workbook: RosterWorkbook | null
  loading: boolean
  error: string
  onFile: (file: File) => void
  onSheetChange: (index: number) => void
  onColumnChange: (index: number) => void
  onEmailColumnChange: (index: number | null) => void
  onBack: () => void
  onContinue: () => void
}

export function RosterStep({
  workbook,
  loading,
  error,
  onFile,
  onSheetChange,
  onColumnChange,
  onEmailColumnChange,
  onBack,
  onContinue,
}: RosterStepProps) {
  const replaceRef = useRef<HTMLInputElement>(null)

  if (!workbook) {
    return (
      <section className="step-screen roster-screen" aria-labelledby="roster-title">
        <div className="step-heading">
          <div><h1 id="roster-title">Add participant names and emails</h1><p>Upload one .xlsx file, then map the name and email columns used for certificates and delivery.</p></div>
          <button className="button button--quiet" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button>
        </div>
        <div className="roster-empty-layout">
          <FileDropzone
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            title={loading ? 'Reading your workbook…' : 'Drop the Excel workbook here'}
            description="The first non-empty row becomes the header. Names make certificates; valid emails enable individual delivery."
            note="Excel .xlsx · up to 15 MB · up to 1,000 participants"
            icon={<FileSpreadsheet size={34} />}
            disabled={loading}
            onFile={onFile}
          />
          <aside className="sheet-example" aria-label="Example workbook format">
            <h2>Keep each person on one row</h2>
            <div className="sheet-example__table" aria-hidden="true">
              <div className="sheet-example__corner" /><div>A</div><div>B</div><div>C</div>
              <div>1</div><strong>Name</strong><strong>Email</strong><span>Team</span>
              <div>2</div><strong>Aarav Mehta</strong><strong>aarav@…</strong><span>Events</span>
              <div>3</div><strong>Isha Reddy</strong><strong>isha@…</strong><span>Design</span>
              <div>4</div><strong>Maya Singh</strong><strong>maya@…</strong><span>Programs</span>
            </div>
            <p><ShieldCheck size={16} /> Participant rows stay in this browser. Nothing is uploaded unless the administrator chooses to email certificates.</p>
          </aside>
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
      </section>
    )
  }

  const activeSheet = workbook.sheets[workbook.activeSheetIndex]
  const selectedHeader = activeSheet?.headers.find((header) => header.index === workbook.activeColumnIndex)
  const selectedEmailHeader = activeSheet?.headers.find((header) => header.index === workbook.activeEmailColumnIndex)
  const deliverableCount = workbook.participants.filter((participant) => participant.emailValid).length

  return (
    <section className="step-screen roster-screen" aria-labelledby="roster-title">
      <div className="step-heading">
        <div><h1 id="roster-title">Confirm participant delivery rows</h1><p>Each certificate name stays paired with the email address from the same spreadsheet row.</p></div>
        <div className="step-heading__actions"><button className="button button--quiet" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button--primary" type="button" disabled={workbook.names.length === 0} onClick={onContinue}>Place the names <ArrowRight size={17} /></button></div>
      </div>
      <div className="roster-workspace">
        <aside className="roster-controls">
          <span className="file-type-chip">XLSX</span>
          <h2>{workbook.fileName}</h2>
          <p>{formatBytes(workbook.file.size)} · processed locally</p>
          <label className="field field--compact"><span>Workbook sheet</span><span className="select-wrap"><select value={workbook.activeSheetIndex} onChange={(event) => onSheetChange(Number(event.target.value))}>{workbook.sheets.map((sheet, index) => <option value={index} key={`${sheet.name}-${index}`}>{sheet.name}</option>)}</select></span></label>
          <label className="field field--compact"><span>Name column</span><span className="select-wrap"><select value={workbook.activeColumnIndex ?? ''} onChange={(event) => onColumnChange(Number(event.target.value))}><option value="" disabled>Choose a column</option>{activeSheet?.headers.map((header) => <option value={header.index} key={`${header.label}-${header.index}`}>{header.label} · {header.populatedRows} filled</option>)}</select></span></label>
          <label className="field field--compact"><span>Email column</span><span className="select-wrap"><select value={workbook.activeEmailColumnIndex ?? ''} onChange={(event) => onEmailColumnChange(event.target.value === '' ? null : Number(event.target.value))}><option value="">No email delivery</option>{activeSheet?.headers.filter((header) => header.index !== workbook.activeColumnIndex).map((header) => <option value={header.index} key={`${header.label}-${header.index}`}>{header.label} · {header.populatedRows} filled</option>)}</select></span></label>
          <div className="email-readiness"><Mail size={17} /><div><strong>{deliverableCount.toLocaleString()} ready to email</strong><span>{workbook.invalidEmailRows ? `${workbook.invalidEmailRows.toLocaleString()} need a valid address` : selectedEmailHeader ? 'Every participant has a valid address' : 'Choose an email column to enable sending'}</span></div></div>
          <input ref={replaceRef} className="visually-hidden" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(file); event.currentTarget.value = '' }} />
          <button className="button button--secondary button--wide" type="button" disabled={loading} onClick={() => replaceRef.current?.click()}><RefreshCw size={17} /> Replace workbook</button>
          {error && <p className="inline-error" role="alert">{error}</p>}
        </aside>
        <div className="roster-preview">
          <div className="roster-preview__header"><div><h2>{selectedHeader?.label ?? 'Choose a name column'}</h2><p>{workbook.names.length.toLocaleString()} certificate names · {deliverableCount.toLocaleString()} deliverable emails</p></div><span className="ready-stamp"><Check size={15} /> Ready</span></div>
          <div className="roster-table roster-table--email" role="table" aria-label="Participant delivery preview">
            <div className="roster-table__head" role="row"><span role="columnheader">Row</span><span role="columnheader">Certificate name</span><span role="columnheader">Email</span><span role="columnheader">Status</span></div>
            {workbook.participants.slice(0, 12).map((participant) => <div className="roster-table__row" role="row" key={`${participant.name}-${participant.rowNumber}`}><span role="cell">{String(participant.rowNumber).padStart(3, '0')}</span><strong role="cell">{participant.name}</strong><span role="cell" title={participant.email}>{participant.email || 'Not mapped'}</span><span className={participant.emailValid ? 'is-valid' : 'is-invalid'} role="cell">{participant.emailValid ? <><Check size={14} /> Send</> : <><CircleAlert size={14} /> Download only</>}</span></div>)}
          </div>
          {workbook.names.length > 12 && <p className="roster-preview__more"><Rows3 size={16} /> Plus {(workbook.names.length - 12).toLocaleString()} more participants in this batch</p>}
          {workbook.names.length === 0 && <div className="roster-empty-result"><TableProperties size={28} /><h3>No names in this column</h3><p>Choose a column with participant names before continuing.</p></div>}
        </div>
      </div>
    </section>
  )
}
