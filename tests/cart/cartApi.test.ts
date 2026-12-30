import { expect, test } from 'vitest'
import { addToCart, getCart, removeFromCart, setQuantity } from '@/features/cart/api/cartApi'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from '../testProducts'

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

test('sets the exact quantity and keeps the order of the cart', async () => {
  await addToCart('headphone-1')
  await addToCart('lamp-1')
  await setQuantity('headphone-1', 5)
  await setQuantity('headphone-1', 3)

  expect(await getCart()).toMatchObject([
    { variant_id: 'headphone-1', quantity: 3 },
    { variant_id: 'lamp-1', quantity: 1 },
  ])
})

test.each([
  ['more than the stock', 6, 'فقط ۵ عدد از این کالا موجود است.'],
  ['zero', 0, 'تعداد باید یک عدد صحیح و حداقل ۱ باشد.'],
  ['a part of one', 1.5, 'تعداد باید یک عدد صحیح و حداقل ۱ باشد.'],
])('rejects %s and keeps the old quantity', async (_, quantity, message) => {
  await addToCart('headphone-1', 2)

  await expect(setQuantity('headphone-1', quantity)).rejects.toThrow(message)
  expect(await getCart()).toMatchObject([{ variant_id: 'headphone-1', quantity: 2 }])
})

test('rejects a quantity after the product is sold out or is not in the cart', async () => {
  await expect(setQuantity('headphone-1', 1)).rejects.toThrow('این کالا دیگر در سبد شما نیست.')

  await addToCart('headphone-1', 2)
  writeStorage(
    'products',
    testProducts.map((product) => ({
      ...product,
      variants: product.variants.map((variant) => ({ ...variant, stock: 0 })),
    })),
  )
  await expect(setQuantity('headphone-1', 1)).rejects.toThrow('این کالا ناموجود شده است.')
})

test('removes only the chosen variant, and removing it again changes nothing', async () => {
  await addToCart('headphone-1')
  await addToCart('headphone-2')
  await removeFromCart('headphone-1')
  await removeFromCart('headphone-1')

  expect(await getCart()).toMatchObject([{ variant_id: 'headphone-2', quantity: 1 }])
})
