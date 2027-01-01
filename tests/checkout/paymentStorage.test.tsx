import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { createOrder, payOrder } from '@/features/checkout/api/checkoutApi'
import { findVariant } from '@/features/products/api/productsApi'
import type { Order } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { readStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

beforeEach(async () => {
  await loginDemo('customer')
  await addToCart('headphone-2')
  await addToCart('tshirt-1')
})

afterEach(() => {
  vi.restoreAllMocks()
})

function failWrite(key: string, skip = 0) {
  const save = Storage.prototype.setItem
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, name, value) {
    if (name === key && skip-- === 0) throw new DOMException('Full', 'QuotaExceededError')
    save.call(this, name, value)
  })
}

test.each(['orders', 'products', 'cart-customer-1', 'notifications'])(
  'rolls back a failed write to %s',
  async (key) => {
    const order = await createOrder({
      address_id: 'address-1',
      shipping_method: 'regular',
      discount_code: null,
    })
    const before = { ...localStorage }
    failWrite(key)
    await expect(payOrder(order.id, true)).rejects.toBeInstanceOf(ApiError)
    expect({ ...localStorage }).toEqual(before)
    await payOrder(order.id, true)
    expect(findVariant('headphone-2')?.variant.stock).toBe(1)
    expect(await getCart()).toEqual([])
  },
)

test('a retry after a storage failure finishes the pending order exactly once', async () => {
  const user = userEvent.setup()
  renderApp('/checkout')
  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  failWrite('orders', 1)
  await user.click(await screen.findByRole('button', { name: 'پرداخت' }))
  await screen.findByText(/فضای مرورگر/)
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  await screen.findByRole('heading', { name: 'پایان خرید' })
  expect(
    readStorage<Order[]>('orders', [])
      .slice(1)
      .map((order) => order.payment_status),
  ).toEqual(['paid'])
  expect(findVariant('headphone-2')?.variant.stock).toBe(1)
})
