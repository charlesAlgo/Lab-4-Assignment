/**
 * ContactForm.test.jsx
 * The admin form for adding or editing a contact message.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ContactForm from '../components/ContactForm'

describe('ContactForm', () => {
  it('shows validation errors and does not save an empty form', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<ContactForm onSave={onSave} onCancel={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Add Contact' }))

    expect(screen.getByText('Please enter a first name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter a last name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves trimmed values when the form is valid', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue()
    render(<ContactForm onSave={onSave} onCancel={() => {}} />)

    await user.type(screen.getByLabelText(/First Name/), '  Ada ')
    await user.type(screen.getByLabelText(/Last Name/), 'Lovelace')
    await user.type(screen.getByLabelText(/Email/), 'ada@example.com')
    await user.type(screen.getByLabelText('Message'), 'Hello!')
    await user.click(screen.getByRole('button', { name: 'Add Contact' }))

    expect(onSave).toHaveBeenCalledWith({
      firstname: 'Ada',
      lastname: 'Lovelace',
      email: 'ada@example.com',
      phone: '',
      message: 'Hello!',
    })
  })

  it('pre-fills the fields when editing an existing message', () => {
    const contact = { firstname: 'Grace', lastname: 'Hopper', email: 'grace@example.com', phone: '', message: 'Hi' }
    render(<ContactForm contact={contact} onSave={vi.fn()} onCancel={() => {}} />)

    expect(screen.getByRole('heading', { name: 'Edit message from Grace Hopper' })).toBeInTheDocument()
    expect(screen.getByLabelText(/First Name/)).toHaveValue('Grace')
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument()
  })

  it('shows the server error when saving fails', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockRejectedValue(new Error('Contact not found'))
    const contact = { firstname: 'Grace', lastname: 'Hopper', email: 'grace@example.com' }
    render(<ContactForm contact={contact} onSave={onSave} onCancel={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Contact not found')
  })

  it('calls onCancel when Cancel is clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    render(<ContactForm onSave={vi.fn()} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
