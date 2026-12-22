import { useEffect, useRef, useState } from 'react'
import type { NameStyle, Notice, RosterWorkbook, TemplateAsset, TemplateEditorConfig, WorkflowStep } from './types'
import { defaultBuiltInConfig, renderBuiltInTemplate } from './lib/builtInTemplates'
import { defaultNameStyle } from './lib/certificate'
import { parseWorkbook, selectEmailColumn, selectNameColumn, selectWorkbookSheet } from './lib/excel'
import { loadTemplate, releaseTemplate } from './lib/template'
import { AppHeader } from './components/AppHeader'
import { DesignStep } from './components/DesignStep'
import { ExportStep } from './components/ExportStep'
import { NoticeRegion } from './components/NoticeRegion'
import { ResetDialog } from './components/ResetDialog'
import { RosterStep } from './components/RosterStep'
import { StepRail } from './components/StepRail'
import { TemplateStep } from './components/TemplateStep'

let noticeSequence = 0

export default function App() {
  const [step, setStep] = useState<WorkflowStep>('template')
  const [template, setTemplate] = useState<TemplateAsset | null>(null)
  const [builtInConfig, setBuiltInConfig] = useState<TemplateEditorConfig>(() => defaultBuiltInConfig())
  const [workbook, setWorkbook] = useState<RosterWorkbook | null>(null)
  const [nameStyle, setNameStyle] = useState<NameStyle>(() => defaultNameStyle(1920))
  const [sampleIndex, setSampleIndex] = useState(0)
  const [templateLoading, setTemplateLoading] = useState(false)
  const [workbookLoading, setWorkbookLoading] = useState(false)
  const [templateError, setTemplateError] = useState('')
  const [workbookError, setWorkbookError] = useState('')
  const [notices, setNotices] = useState<Notice[]>([])
  const [resetOpen, setResetOpen] = useState(false)
  const templateRef = useRef<TemplateAsset | null>(null)

  useEffect(() => {
    templateRef.current = template
  }, [template])

  useEffect(() => () => releaseTemplate(templateRef.current), [])

  const addNotice = (tone: Notice['tone'], message: string) => {
    const id = ++noticeSequence
    setNotices([{ id, tone, message }])
    window.setTimeout(() => setNotices((current) => current.filter((notice) => notice.id !== id)), 3800)
  }

  const installTemplate = (nextTemplate: TemplateAsset) => {
    releaseTemplate(template)
    setTemplate(nextTemplate)
    setNameStyle(defaultNameStyle(nextTemplate.width))
  }

  const clearBatch = () => {
    releaseTemplate(template)
    setTemplate(null)
    setWorkbook(null)
    setNameStyle(defaultNameStyle(1920))
    setSampleIndex(0)
    setTemplateError('')
    setWorkbookError('')
    setStep('template')
    setResetOpen(false)
  }

  const requestReset = () => {
    if (!template && !workbook) return
    setResetOpen(true)
  }

  const handleTemplate = async (file: File) => {
    setTemplateLoading(true)
    setTemplateError('')
    try {
      const nextTemplate = await loadTemplate(file)
      installTemplate({ ...nextTemplate, source: 'upload' })
      addNotice('success', 'Template ready. Its exact dimensions will be used for every certificate.')
    } catch (caught) {
      setTemplateError(caught instanceof Error ? caught.message : 'The template could not be loaded.')
    } finally {
      setTemplateLoading(false)
    }
  }

  const handleBuiltInTemplate = async () => {
    setTemplateLoading(true)
    setTemplateError('')
    try {
      const file = await renderBuiltInTemplate(builtInConfig)
      const nextTemplate = await loadTemplate(file)
      installTemplate({ ...nextTemplate, source: 'builtin', builtInConfig })
      addNotice('success', 'Custom template rendered and ready for participant names.')
    } catch (caught) {
      setTemplateError(caught instanceof Error ? caught.message : 'The built-in template could not be rendered.')
    } finally {
      setTemplateLoading(false)
    }
  }

  const handleWorkbook = async (file: File) => {
    setWorkbookLoading(true)
    setWorkbookError('')
    try {
      const nextWorkbook = await parseWorkbook(file)
      setWorkbook(nextWorkbook)
      setSampleIndex(0)
      const deliverable = nextWorkbook.participants.filter((participant) => participant.emailValid).length
      addNotice('success', `${nextWorkbook.names.length.toLocaleString()} names and ${deliverable.toLocaleString()} deliverable emails are ready.`)
    } catch (caught) {
      setWorkbookError(caught instanceof Error ? caught.message : 'The workbook could not be read.')
    } finally {
      setWorkbookLoading(false)
    }
  }

  const handleSheetChange = (index: number) => {
    if (!workbook) return
    setWorkbookError('')
    try {
      setWorkbook(selectWorkbookSheet(workbook, index))
      setSampleIndex(0)
    } catch (caught) {
      setWorkbookError(caught instanceof Error ? caught.message : 'This sheet could not be selected.')
    }
  }

  const handleColumnChange = (index: number) => {
    if (!workbook) return
    setWorkbookError('')
    try {
      setWorkbook(selectNameColumn(workbook, index))
      setSampleIndex(0)
    } catch (caught) {
      setWorkbookError(caught instanceof Error ? caught.message : 'This name column could not be selected.')
    }
  }

  const handleEmailColumnChange = (index: number | null) => {
    if (!workbook) return
    setWorkbookError('')
    try {
      setWorkbook(selectEmailColumn(workbook, index))
    } catch (caught) {
      setWorkbookError(caught instanceof Error ? caught.message : 'This email column could not be selected.')
    }
  }

  const selectStep = (nextStep: WorkflowStep) => {
    if (nextStep === 'template') setStep(nextStep)
    else if (nextStep === 'roster' && template) setStep(nextStep)
    else if ((nextStep === 'design' || nextStep === 'export') && template && workbook?.names.length) setStep(nextStep)
  }

  return (
    <div className="app-shell">
      <AppHeader onReset={requestReset} />
      <StepRail current={step} templateReady={Boolean(template)} rosterReady={Boolean(workbook?.names.length)} onSelect={selectStep} />
      <main className="app-main">
        {step === 'template' && (
          <TemplateStep
            template={template}
            builtInConfig={builtInConfig}
            loading={templateLoading}
            error={templateError}
            onFile={(file) => void handleTemplate(file)}
            onBuiltInConfigChange={setBuiltInConfig}
            onUseBuiltIn={handleBuiltInTemplate}
            onContinue={() => setStep('roster')}
          />
        )}
        {step === 'roster' && template && (
          <RosterStep
            workbook={workbook}
            loading={workbookLoading}
            error={workbookError}
            onFile={(file) => void handleWorkbook(file)}
            onSheetChange={handleSheetChange}
            onColumnChange={handleColumnChange}
            onEmailColumnChange={handleEmailColumnChange}
            onBack={() => setStep('template')}
            onContinue={() => setStep('design')}
          />
        )}
        {step === 'design' && template && workbook && workbook.names.length > 0 && (
          <DesignStep
            template={template}
            workbook={workbook}
            style={nameStyle}
            sampleIndex={sampleIndex}
            onStyleChange={setNameStyle}
            onSampleChange={setSampleIndex}
            onBack={() => setStep('roster')}
            onContinue={() => setStep('export')}
          />
        )}
        {step === 'export' && template && workbook && workbook.names.length > 0 && (
          <ExportStep
            template={template}
            names={workbook.names}
            participants={workbook.participants}
            style={nameStyle}
            sampleIndex={sampleIndex}
            onBack={() => setStep('design')}
            onReset={requestReset}
          />
        )}
      </main>
      <NoticeRegion notices={notices} onDismiss={(id) => setNotices((current) => current.filter((notice) => notice.id !== id))} />
      <ResetDialog open={resetOpen} onCancel={() => setResetOpen(false)} onConfirm={clearBatch} />
    </div>
  )
}
