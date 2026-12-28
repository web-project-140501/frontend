import { expect, test } from 'vitest'
import { addToCart, getCart } from '@/features/cart/api/cartApi'

test('returns the product details the cart page needs', async () => {
  await addToCart('headphone-1')

  expect(await getCart()).toEqual([
    expect.objectContaining({
      variant_id: 'headphone-1',
      quantity: 1,
      title: 'هدفون بی‌سیم',
      variant_name: 'مشکی',
      seller_name: 'دیجینو',
      price: 4250000,
      stock: 5,
    }),
  ])
})

test('stops adding a product when its stock is reached', async () => {
  await addToCart('lamp-1')
  await addToCart('lamp-1')
  await addToCart('lamp-1')

  expect(await getCart()).toEqual([expect.objectContaining({ variant_id: 'lamp-1', quantity: 2 })])
})

test('does not add an unavailable product', async () => {
  await addToCart('coffee-maker-1')

  expect(await getCart()).toEqual([])
})
