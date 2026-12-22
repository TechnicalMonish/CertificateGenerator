import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('CertForge app shell', () => {
  it('opens the public generator without any sign-in or AWS branding', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Choose the certificate foundation' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Template library/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Files stay in your browser')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/AWS|Amplify|re:Invent/i)
  })
})
