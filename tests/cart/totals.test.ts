import { expect, test } from 'vitest'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { calculateTotals } from '@/features/cart/utils/totals'
import type { CartLine } from '@/shared/types/models'

function line(seller_id: string, price: number, quantity = 1, stock = 10): CartLine {
  return {
    variant_id: `${seller_id}-${price}`,
    product_id: 'product',
    title: 'کالا',
    variant_name: 'ساده',
    image: '',
    seller_id,
    seller_name: seller_id,
    original_price: null,
    price,
    quantity,
    stock,
  }
}

test('adds the items, the shipping of each seller and the final total', () => {
  const items = [line('a', 500000, 2), line('a', 300000), line('b', 400000)]

  expect(calculateTotals(items)).toEqual({
    original_total: 1700000,
    sale_total: 0,
    items_total: 1700000,
    discount_total: 0,
    shipping_total: 120000,
    total: 1820000,
    package_count: 2,
    can_checkout: true,
  })
})

test('makes the shipping free only for a seller whose items reach the limit', () => {
  expect(calculateTotals([line('a', 1999999)]).shipping_total).toBe(60000)
  expect(calculateTotals([line('a', 1000000, 2)]).shipping_total).toBe(0)
  expect(calculateTotals([line('a', 2000000), line('b', 100000)]).shipping_total).toBe(60000)
})

test('charges express post for every seller', () => {
  const items = [line('a', 2000000), line('b', 100000)]

  expect(calculateTotals(items, { shippingMethod: 'express' }).shipping_total).toBe(180000)
})

test('takes the discount from the items and not from the shipping, as a whole number', () => {
  expect(calculateTotals([line('a', 100005)], { discountPercent: 10 })).toMatchObject({
    discount_total: 10000,
    shipping_total: 60000,
    total: 150005,
  })
})

test('shows what the user saves on the items, without changing the total', () => {
  const items = [{ ...line('a', 800000, 2), original_price: 1000000 }, line('a', 500000)]

  expect(calculateTotals(items)).toMatchObject({
    original_total: 2500000,
    sale_total: 400000,
    items_total: 2100000,
    discount_total: 0,
    total: 2100000,
  })
})

test('leaves out sold-out items and does not allow a checkout', () => {
  const totals = calculateTotals([line('a', 500000), line('b', 700000, 1, 0)])

  expect(totals).toMatchObject({ items_total: 500000, package_count: 1, can_checkout: false })
})

test('does not allow a checkout with an empty cart or more than the stock', async () => {
  expect(calculateTotals([])).toMatchObject({ total: 0, can_checkout: false })
  expect(calculateTotals([line('a', 500000, 3, 2)]).can_checkout).toBe(false)

  await addToCart('headphone-1')
  expect(calculateTotals(await getCart()).can_checkout).toBe(true)
})
