/**
 * FormField.test.jsx
 * The shared labelled input used by every form on the site.
 */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FormField from '../components/FormField'

describe('FormField', () => {
  it('links the label to the input', () => {
    render(<FormField label="Email" name="email" value="" onChange={() => {}} />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('id', 'field-email')
    expect(input.tagName).toBe('INPUT')
  })

  it('shows a required mark and sets the required attribute', () => {
    render(<FormField label="Name" name="name" required value="" onChange={() => {}} />)
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeRequired()
  })

  it('renders a textarea when multiline is set', () => {
    render(<FormField label="Message" name="message" multiline value="" onChange={() => {}} />)
    expect(screen.getByLabelText('Message').tagName).toBe('TEXTAREA')
  })

  it('shows the error message and marks the input invalid', () => {
    render(<FormField label="Email" name="email" error="Please enter a valid email address." value="" onChange={() => {}} />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Please enter a valid email address.')
  })

  it('shows the hint only while there is no error', () => {
    const { rerender } = render(<FormField label="Phone" name="phone" hint="Optional" value="" onChange={() => {}} />)
    expect(screen.getByText('Optional')).toBeInTheDocument()

    rerender(<FormField label="Phone" name="phone" hint="Optional" error="Too short" value="" onChange={() => {}} />)
    expect(screen.queryByText('Optional')).not.toBeInTheDocument()
    expect(screen.getByText('Too short')).toBeInTheDocument()
  })
})
