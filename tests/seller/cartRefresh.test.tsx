import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { setCurrentUserId } from '@/shared/utils/session'
import { renderApp } from '../renderApp'

test('the header updates immediately when the seller deletes a cart product', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-digino')
  await addToCart('headphone-1')
  renderApp('/seller/products')
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await user.click(await screen.findByRole('button', { name: 'حذف هدفون بی‌سیم' }))
  await user.click(screen.getByRole('button', { name: 'حذف کالا' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید' })).toBeInTheDocument()
})

test('removing a variant also refreshes the cart on edit', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-digino')
  await addToCart('headphone-1')
  renderApp('/seller/products/headphone')
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await user.click(await screen.findByRole('button', { name: 'حذف گونهٔ ۱' }))
  await user.click(screen.getByRole('button', { name: 'ذخیرهٔ تغییرها' }))
  await screen.findByRole('heading', { name: 'کالاهای من' })
  expect(await screen.findByRole('link', { name: 'سبد خرید' })).toBeInTheDocument()
})
