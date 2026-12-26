import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('sends a guest to login and then back to the page they wanted', async () => {
  const user = userEvent.setup()
  renderApp('/account/orders')

  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))

  expect(await screen.findByRole('heading', { name: 'سفارش‌های من' })).toBeInTheDocument()
})

test('does not let a customer open the admin panel', async () => {
  const user = userEvent.setup()
  renderApp('/admin')

  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))

  expect(await screen.findByRole('heading', { name: 'دسترسی ندارید' })).toBeInTheDocument()
})

test('shows the seller panel link only after a seller signs in', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  expect(screen.queryByRole('link', { name: 'پنل فروشنده' })).not.toBeInTheDocument()

  await user.click(await screen.findByRole('button', { name: 'ورود با حساب فروشنده' }))
  await user.click(await screen.findByRole('link', { name: 'پنل فروشنده' }))

  expect(await screen.findByRole('heading', { name: 'پنل فروشنده' })).toBeInTheDocument()
})
