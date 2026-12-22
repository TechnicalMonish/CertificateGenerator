import type { WorkflowStep } from '../types'
import { MosaicMark } from './MosaicMark'

interface StepRailProps {
  current: WorkflowStep
  templateReady: boolean
  rosterReady: boolean
  onSelect: (step: WorkflowStep) => void
}

const steps: readonly { id: WorkflowStep; label: string; detail: string }[] = [
  { id: 'template', label: 'Template', detail: 'PNG or JPG' },
  { id: 'roster', label: 'Attendees', detail: 'Excel names' },
  { id: 'design', label: 'Place name', detail: 'Style and preview' },
  { id: 'export', label: 'Generate', detail: 'Check and download' },
]

export function StepRail({ current, templateReady, rosterReady, onSelect }: StepRailProps) {
  const currentIndex = steps.findIndex((step) => step.id === current)
  const canOpen = (index: number) => index === 0 || (index === 1 && templateReady) || (index >= 2 && templateReady && rosterReady)

  return (
    <nav className="step-rail" aria-label="Certificate workflow">
      {steps.map((step, index) => {
        const complete = index < currentIndex || (index === 0 && templateReady && current !== 'template') || (index === 1 && rosterReady && !['template', 'roster'].includes(current))
        const active = step.id === current
        return (
          <button
            className={`step-rail__step${active ? ' step-rail__step--active' : ''}${complete ? ' step-rail__step--complete' : ''}`}
            type="button"
            key={step.id}
            onClick={() => onSelect(step.id)}
            disabled={!canOpen(index)}
            aria-current={active ? 'step' : undefined}
          >
            <span className="step-rail__index">{complete ? <MosaicMark /> : index + 1}</span>
            <span><strong>{step.label}</strong><small>{step.detail}</small></span>
          </button>
        )
      })}
    </nav>
  )
}
