/**
 * ProtectedRoute.test.jsx
 * Who may see an admin-only page: visitors are sent to sign in, ordinary
 * users see "Not authorized", and the admin sees the page.
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ProtectedRoute from '../components/ProtectedRoute'
import { AuthContext } from '../context/authContext'

const renderAt = (auth) =>
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/messages']}>
        <Routes>
          <Route path="/signin" element={<h1>Sign In Page</h1>} />
          <Route
            path="/messages"
            element={
              <ProtectedRoute requireRole="admin">
                <h1>Messages Page</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  )

describe('ProtectedRoute', () => {
  it('shows a loading message while the session is being checked', () => {
    renderAt({ user: null, status: 'checking' })
    expect(screen.getByText('Checking your session…')).toBeInTheDocument()
  })

  it('redirects a visitor to the sign-in page', () => {
    renderAt({ user: null, status: 'idle' })
    expect(screen.getByRole('heading', { name: 'Sign In Page' })).toBeInTheDocument()
  })

  it('blocks a signed-in user who is not the admin', () => {
    renderAt({ user: { name: 'Jo', role: 'user' }, status: 'authenticated' })
    expect(screen.getByRole('heading', { name: 'Not authorized' })).toBeInTheDocument()
    expect(screen.queryByText('Messages Page')).not.toBeInTheDocument()
  })

  it('lets the admin see the page', () => {
    renderAt({ user: { name: 'Admin', role: 'admin' }, status: 'authenticated' })
    expect(screen.getByRole('heading', { name: 'Messages Page' })).toBeInTheDocument()
  })
})
