import { expect, test } from 'vitest'
import { getComparison } from '@/features/products/api/productsApi'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from '../testProducts'

test('compares at most four unique products in selection order', async () => {
  const { items } = await getComparison([
    'phone',
    '',
    'phone',
    'mugs',
    'headphone',
    'coffee-maker',
    'tshirt',
  ])
  expect(items.map((item) => item.product.id)).toEqual([
    'phone',
    'mugs',
    'headphone',
    'coffee-maker',
  ])
  expect(items.map((item) => item.difference)).toEqual([28810000, 0, 3560000, 4490000])
  expect(items[3].variant?.stock).toBe(0)
})

test('compares card prices and keeps tied, missing and unpriced products distinct', async () => {
  const [a, b, c] = testProducts
  writeStorage('products', [{ ...a, variants: [] }, { ...b, variants: c.variants }, c])
  const { items, missing } = await getComparison(['deleted', a.id, b.id, c.id])
  expect(missing).toBe(1)
  expect(items.map((item) => item.difference)).toEqual([null, 0, 0])
  expect((await getComparison([b.id])).items[0].difference).toBeNull()
})
