/**
 * ProjectCard.test.jsx
 * One project from the database rendered as a card.
 */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProjectCard from '../components/ProjectCard'

const fullProject = {
  title: 'AI Drawing Takeoff',
  description: 'Reads electrical drawings and counts devices.',
  role: 'Lead developer',
  outcome: 'Cut estimating time in half.',
  completion: '2026-04-15',
  image: 'images/project-1.svg',
  technologies: ['React', 'Node.js', 'MongoDB'],
}

describe('ProjectCard', () => {
  it('shows every field of a complete project', () => {
    render(<ProjectCard project={fullProject} />)

    expect(screen.getByRole('heading', { name: 'AI Drawing Takeoff' })).toBeInTheDocument()
    expect(screen.getByText(fullProject.description)).toBeInTheDocument()
    expect(screen.getByText('Lead developer')).toBeInTheDocument()
    expect(screen.getByText('Cut estimating time in half.')).toBeInTheDocument()
    expect(screen.getByText('Completed April 2026')).toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('alt', 'Screenshot of the AI Drawing Takeoff project')
  })

  it('lists each technology as a tag', () => {
    render(<ProjectCard project={fullProject} />)
    const tags = within(screen.getByRole('list', { name: 'Technologies used' })).getAllByRole('listitem')
    expect(tags.map((tag) => tag.textContent)).toEqual(['React', 'Node.js', 'MongoDB'])
  })

  it('leaves out optional fields when they are missing', () => {
    render(<ProjectCard project={{ title: 'Minimal', description: 'Only the basics.' }} />)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByText(/Role:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Outcome:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Completed/)).not.toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('renders children (the admin buttons) inside the card', () => {
    render(
      <ProjectCard project={fullProject}>
        <button type="button">Edit</button>
      </ProjectCard>
    )
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })
})
