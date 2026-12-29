import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { renderApp } from '../renderApp'

test('empties the cart only after the reset is confirmed', async () => {
  const user = userEvent.setup()
  await addToCart('mugs-1')
  renderApp()
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })

  await user.click(screen.getByRole('button', { name: 'بازنشانی دادهٔ نمونه' }))
  expect(screen.getByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'بازنشانی' }))

  expect(await screen.findByRole('link', { name: 'سبد خرید' })).toBeInTheDocument()
})
