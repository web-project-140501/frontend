import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

const title = 'چراغ مطالعهٔ رومیزی با نور قابل تنظیم'

async function addLamp(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: `افزودن به سبد: ${title}` }))
}

async function loginAsCustomer(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('link', { name: 'ورود' }))
  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))
  await screen.findByRole('link', { name: 'حساب من' })
}

test('moves the guest cart to the customer after login and empties it for guests', async () => {
  const user = userEvent.setup()
  renderApp()

  await addLamp(user)
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await loginAsCustomer(user)
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'حساب من' }))
  await user.click(await screen.findByRole('button', { name: 'خروج' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید' })).toBeInTheDocument()
})

test('does not go over the stock when both carts have the same product', async () => {
  const user = userEvent.setup()
  localStorage.setItem('cart-customer-1', '[{"variant_id":"lamp-1","quantity":2}]')
  renderApp()

  await addLamp(user)
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await loginAsCustomer(user)

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})
