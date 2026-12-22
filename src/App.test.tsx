import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('CertForge app shell', () => {
  it('opens the public generator as an upload-only flow with an admin entry point', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Upload your certificate template' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Admin login/ })).toBeInTheDocument()
    expect(screen.queryByText(/Template library/i)).not.toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/AWS|Amplify|re:Invent/i)
  })
})
