import { expect, test } from 'vitest'
import { addToCart, getCart } from '@/features/cart/cartApi'

test('returns the product details the cart page needs', async () => {
  await addToCart('headphone-1')

  expect(await getCart()).toEqual([
    expect.objectContaining({
      variant_id: 'headphone-1',
      quantity: 1,
      title: 'هدفون بی‌سیم',
      variant_name: 'مشکی',
      seller_name: 'فروشگاه آوا',
      price: 4250000,
      stock: 5,
    }),
  ])
})
