/**
 * Home.test.jsx
 * The landing page shows the welcome hero, the mission and the "What's New" note.
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Home from '../pages/Home'
import { personalInfo } from '../data/portfolioData'

function renderHome() {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )
}

describe('Home', () => {
  it('shows the welcome hero with my name', () => {
    renderHome()

    expect(screen.getByRole('heading', { level: 1, name: personalInfo.legalName })).toBeInTheDocument()
    expect(screen.getByText(personalInfo.welcomeMessage)).toBeInTheDocument()
  })

  it('shows the "What\'s New" section with the latest update', () => {
    renderHome()

    const section = screen.getByRole('region', { name: "What's New" })
    expect(section).toHaveTextContent(personalInfo.whatsNew)
  })
})
