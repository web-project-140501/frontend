import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { setCurrentUserId } from '@/shared/utils/session'
import { renderApp } from '../renderApp'

const name = 'علاقه‌مندی: هدفون بی‌سیم'

test('saves a product, keeps it after the app is reopened, and removes it', async () => {
  const user = userEvent.setup()
  setCurrentUserId('customer-1')
  const { unmount } = renderApp('/products')
  await screen.findByRole('link', { name: 'حساب من' })

  await user.click(await screen.findByRole('button', { name }))
  await screen.findByRole('button', { name, pressed: true })
  unmount()
  renderApp('/products')

  await screen.findByRole('link', { name: 'حساب من' })
  await user.click(await screen.findByRole('button', { name, pressed: true }))
  expect(await screen.findByRole('button', { name, pressed: false })).toBeInTheDocument()
})

test('sends a guest to login and then back to the products', async () => {
  const user = userEvent.setup()
  renderApp('/products')

  await user.click(await screen.findByRole('button', { name }))
  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))

  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
})
