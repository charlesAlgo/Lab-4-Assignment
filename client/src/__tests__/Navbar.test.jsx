/**
 * Navbar.test.jsx
 * The navigation bar on every page, for a visitor, a user and the admin.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Navbar from '../components/Navbar'
import { AuthContext } from '../context/authContext'

const renderNavbar = (auth) =>
  render(
    <AuthContext.Provider value={{ user: null, isAdmin: false, signout: vi.fn(), ...auth }}>
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    </AuthContext.Provider>
  )

describe('Navbar', () => {
  it('links to every page', () => {
    renderNavbar()
    for (const label of ['Home', 'About Me', 'Projects', 'Education', 'Services', 'Contact']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'About Me' })).toHaveAttribute('href', '/about')
  })

  it('shows Sign In and Sign Up to a visitor', () => {
    renderNavbar()
    expect(screen.getByRole('link', { name: 'Sign In' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign Up' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Messages' })).not.toBeInTheDocument()
  })

  it('greets a signed-in user by first name and offers Sign Out', () => {
    renderNavbar({ user: { name: 'Jordan Lee', email: 'j@x.com', role: 'user' } })
    expect(screen.getByText(/Hi, Jordan/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign Out' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign In' })).not.toBeInTheDocument()
  })

  it('shows the Admin badge and Messages link to the admin', () => {
    renderNavbar({ user: { name: 'Site Admin', email: 'a@x.com', role: 'admin' }, isAdmin: true })
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Messages' })).toBeInTheDocument()
  })

  it('opens and closes the mobile menu', async () => {
    const user = userEvent.setup()
    renderNavbar()
    const toggle = screen.getByRole('button', { name: 'Toggle navigation menu' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('calls signout when Sign Out is clicked', async () => {
    const user = userEvent.setup()
    const signout = vi.fn().mockResolvedValue()
    renderNavbar({ user: { name: 'Jordan Lee', role: 'user' }, signout })

    await user.click(screen.getByRole('button', { name: 'Sign Out' }))
    expect(signout).toHaveBeenCalledOnce()
  })
})
