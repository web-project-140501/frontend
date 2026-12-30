import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'
import './browserCrypto'

test('shows field errors, focuses the first invalid field and keeps valid edits', async () => {
  const user = userEvent.setup()
  renderApp('/register')
  const name = await screen.findByLabelText('نام و نام خانوادگی')
  await user.type(screen.getByLabelText('ایمیل'), 'bad')
  const password = screen.getByLabelText('گذرواژه')
  await user.type(password, '123')
  await user.click(screen.getByRole('button', { name: 'ثبت‌نام' }))
  expect(await screen.findByText('نامتان را بنویسید.')).toBeInTheDocument()
  expect(name).toHaveFocus()
  expect(screen.getByLabelText('ایمیل')).toHaveAccessibleDescription('یک ایمیل معتبر وارد کنید.')
  expect(password).toHaveAccessibleDescription('گذرواژه باید حداقل ۸ نویسه داشته باشد.')
  await user.type(name, 'سارا')
  expect(name).toBeValid()
  expect(password).toBeInvalid()
  await user.click(screen.getByRole('button', { name: 'نمایش گذرواژه' }))
  expect(password).toHaveAttribute('type', 'text')
})

test('a guest registers, keeps their basket and returns to the requested page', async () => {
  const user = userEvent.setup()
  renderApp('/products/mugs')
  await user.click(await screen.findByRole('button', { name: 'افزودن به سبد خرید' }))
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await user.click(screen.getByRole('link', { name: 'پشتیبانی' }))
  await user.click(await screen.findByRole('link', { name: 'ثبت‌نام' }))
  await user.type(await screen.findByLabelText('نام و نام خانوادگی'), 'زهرا')
  await user.type(screen.getByLabelText('ایمیل'), 'zahra@example.com')
  await user.type(screen.getByLabelText('گذرواژه'), 'test-example{Enter}')
  // The header can reflect the new account before the router finishes redirecting.
  await screen.findByRole('link', { name: 'پشتیبانی', current: 'page' })
  expect(screen.getByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'حساب من' }))
  await user.click(await screen.findByRole('button', { name: 'خروج' }))
  await screen.findByRole('link', { name: 'سبد خرید' })
  await user.click(screen.getByRole('link', { name: 'ورود' }))
  await user.type(await screen.findByLabelText('ایمیل'), 'zahra@example.com')
  await user.type(screen.getByLabelText('گذرواژه'), 'test-example{Enter}')
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
})

test('keeps the user on the login form after a wrong password', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  await user.type(await screen.findByLabelText('ایمیل'), 'customer@example.com')
  await user.type(screen.getByLabelText('گذرواژه'), 'not-it{Enter}')
  expect(await screen.findByRole('alert')).toHaveTextContent('ایمیل یا گذرواژه درست نیست.')
})

test('carries the email but not the password from duplicate signup to the requested login', async () => {
  const user = userEvent.setup()
  renderApp('/tickets')
  await user.click(await screen.findByRole('link', { name: 'ثبت‌نام' }))
  await user.type(await screen.findByLabelText('نام و نام خانوادگی'), 'سارا')
  await user.type(screen.getByLabelText('ایمیل'), 'customer@example.com')
  await user.type(screen.getByLabelText('گذرواژه'), 'sample-only{Enter}')
  expect(await screen.findByText(/این ایمیل قبلاً ثبت شده است/)).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'ورود با این ایمیل' }))
  await screen.findByRole('heading', { name: 'ورود به بلوما' })
  expect(screen.getByLabelText('ایمیل')).toHaveValue('customer@example.com')
  expect(screen.getByLabelText('گذرواژه')).toHaveValue('')
  await user.click(screen.getByRole('button', { name: 'ورود با حساب مشتری' }))
  expect(await screen.findByRole('link', { name: 'پشتیبانی', current: 'page' })).toBeInTheDocument()
})
