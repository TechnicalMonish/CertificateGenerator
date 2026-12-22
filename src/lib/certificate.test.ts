import { describe, expect, it } from 'vitest'
import { createStaticTextLayer, defaultTextLayers, resolveLayerText } from './certificate'

describe('certificate text layers', () => {
  it('starts with one dynamic participant-name layer', () => {
    const [layer] = defaultTextLayers(1600)
    expect(layer).toMatchObject({
      id: 'participant-name',
      label: 'Participant name',
      content: '{{name}}',
      kind: 'participant',
      visible: true,
    })
    expect(resolveLayerText(layer!, 'Aarav Mehta')).toBe('Aarav Mehta')
  })

  it('creates independent static layers with editable content', () => {
    const first = createStaticTextLayer(1600, 1)
    const second = createStaticTextLayer(1600, 2)
    expect(first.id).not.toBe(second.id)
    expect(first.kind).toBe('static')
    expect(first.content).toBe('Your text here')
    expect(second.y).toBeGreaterThan(first.y)
  })
})
