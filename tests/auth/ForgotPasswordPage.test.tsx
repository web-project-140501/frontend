import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import * as auth from '@/features/auth/api/authApi'
import { renderApp } from '../renderApp'

vi.mock('@/features/auth/api/authApi', { spy: true })
afterEach(() => vi.clearAllMocks())
const submit = () => screen.getByRole('button', { name: 'ثبت درخواست بازیابی' })

test('passes the email from sign-in, shows a mock result and lets the user edit it', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  await user.type(await screen.findByLabelText('ایمیل'), 'shop@example.com')
  await user.click(screen.getByRole('link', { name: 'گذرواژه را فراموش کرده‌ام' }))
  expect(screen.getByLabelText('ایمیل')).toHaveValue('shop@example.com')
  await user.click(submit())
  expect(await screen.findByRole('heading', { name: 'درخواست بازیابی ثبت شد' })).toHaveFocus()
  expect(screen.getByText(/ایمیلی ارسال نمی‌شود/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'ویرایش ایمیل' }))
  const field = screen.getByLabelText('ایمیل')
  expect(field).toHaveFocus()
  await user.clear(field)
  await user.type(field, 'second@example.com')
  await user.click(screen.getByRole('link', { name: 'بازگشت به ورود' }))
  expect(await screen.findByLabelText('ایمیل')).toHaveValue('second@example.com')
})

test('focuses the invalid field and clears its message while correcting', async () => {
  const user = userEvent.setup()
  renderApp('/forgot-password')
  await user.click(submit())
  const field = screen.getByLabelText('ایمیل')
  await screen.findByText('ایمیل را وارد کنید.')
  expect(field).toHaveFocus()
  await user.type(field, 'bad{Enter}')
  await screen.findByText('یک ایمیل معتبر وارد کنید.')
  await user.type(field, '@example.com')
  expect(field).toBeValid()
})

test('blocks duplicates during a request and supports retry after an error', async () => {
  const user = userEvent.setup()
  let reject!: (reason: Error) => void
  const promise = new Promise<void>((_, fail) => {
    reject = fail
  })
  vi.mocked(auth.requestPasswordReset).mockReturnValueOnce(promise)
  renderApp('/forgot-password')
  await user.type(screen.getByLabelText('ایمیل'), 'trial@example.com')
  const button = submit()
  await user.dblClick(button)
  expect(button).toBeDisabled()
  expect(auth.requestPasswordReset).toHaveBeenCalledTimes(1)
  reject(new Error('offline'))
  await screen.findByRole('alert')
  await user.click(submit())
  expect(await screen.findByRole('heading', { name: 'درخواست بازیابی ثبت شد' })).toBeInTheDocument()
})

test('offers sign-in first after confirmation and carries the address back', async () => {
  const user = userEvent.setup()
  renderApp('/forgot-password')
  await user.type(screen.getByLabelText('ایمیل'), 'back@example.com{Enter}')
  const heading = await screen.findByRole('heading', { name: 'درخواست بازیابی ثبت شد' })
  expect(heading).toHaveFocus()
  expect(screen.getByText('back@example.com')).toBeInTheDocument()
  await user.tab()
  const back = screen.getByRole('link', { name: 'بازگشت به ورود' })
  expect(back).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'ویرایش ایمیل' })).toHaveFocus()
  await user.click(back)
  expect(await screen.findByLabelText('ایمیل')).toHaveValue('back@example.com')
})
