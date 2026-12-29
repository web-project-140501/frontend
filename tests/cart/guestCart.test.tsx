import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { renderApp } from '../renderApp'

async function loginAsCustomer(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('link', { name: 'ورود' }))
  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))
  await screen.findByRole('link', { name: 'حساب من' })
}

test('moves the guest cart to the customer after login and empties it for guests', async () => {
  const user = userEvent.setup()
  await addToCart('lamp-1')
  renderApp()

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
  await addToCart('lamp-1')
  renderApp()

  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await loginAsCustomer(user)

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})
