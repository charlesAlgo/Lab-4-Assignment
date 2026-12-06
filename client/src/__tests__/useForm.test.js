/**
 * useForm.test.js
 * The controlled-form hook behind every form: validation, change handling,
 * submitting state and server errors.
 */
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useForm, { EMAIL_PATTERN, isBlank } from '../hooks/useForm'

const validate = (values) => ({
  email: EMAIL_PATTERN.test(values.email) ? undefined : 'Invalid email',
})
const fakeEvent = () => ({ preventDefault: vi.fn() })

describe('useForm', () => {
  it('starts with the initial values and no errors', () => {
    const { result } = renderHook(() => useForm({ email: 'a@b.co' }, validate))
    expect(result.current.values).toEqual({ email: 'a@b.co' })
    expect(result.current.errors).toEqual({})
    expect(result.current.submitting).toBe(false)
  })

  it('does not call the submit callback when validation fails', async () => {
    const onValid = vi.fn()
    const { result } = renderHook(() => useForm({ email: 'not-an-email' }, validate))

    await act(() => result.current.handleSubmit(onValid)(fakeEvent()))

    expect(onValid).not.toHaveBeenCalled()
    expect(result.current.errors.email).toBe('Invalid email')
  })

  it('clears a field error as soon as that field changes', async () => {
    const { result } = renderHook(() => useForm({ email: '' }, validate))
    await act(() => result.current.handleSubmit(vi.fn())(fakeEvent()))
    expect(result.current.errors.email).toBe('Invalid email')

    act(() => result.current.handleChange({ target: { name: 'email', value: 'me@site.com' } }))

    expect(result.current.values.email).toBe('me@site.com')
    expect(result.current.errors.email).toBeUndefined()
  })

  it('submits valid values', async () => {
    const onValid = vi.fn().mockResolvedValue()
    const { result } = renderHook(() => useForm({ email: 'me@site.com' }, validate))

    await act(() => result.current.handleSubmit(onValid)(fakeEvent()))

    expect(onValid).toHaveBeenCalledWith({ email: 'me@site.com' })
    expect(result.current.submitting).toBe(false)
  })

  it('turns a thrown error into serverError', async () => {
    const onValid = vi.fn().mockRejectedValue(new Error('Email already exists'))
    const { result } = renderHook(() => useForm({ email: 'me@site.com' }, validate))

    await act(() => result.current.handleSubmit(onValid)(fakeEvent()))

    expect(result.current.serverError).toBe('Email already exists')
  })

  it('reset() restores the initial values', () => {
    const { result } = renderHook(() => useForm({ email: 'first@site.com' }, validate))
    act(() => result.current.handleChange({ target: { name: 'email', value: 'x' } }))
    act(() => result.current.reset())
    expect(result.current.values.email).toBe('first@site.com')
  })
})

describe('validation helpers', () => {
  it('isBlank treats whitespace, null and undefined as blank', () => {
    expect(isBlank('   ')).toBe(true)
    expect(isBlank(null)).toBe(true)
    expect(isBlank(undefined)).toBe(true)
    expect(isBlank(' hi ')).toBe(false)
  })

  it('EMAIL_PATTERN accepts real addresses and rejects bad ones', () => {
    expect(EMAIL_PATTERN.test('student@centennialcollege.ca')).toBe(true)
    expect(EMAIL_PATTERN.test('no-at-sign.com')).toBe(false)
    expect(EMAIL_PATTERN.test('two words@site.com')).toBe(false)
  })
})
