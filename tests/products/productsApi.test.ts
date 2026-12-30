import { expect, test } from 'vitest'
import { getProduct, getProducts } from '@/features/products/api/productsApi'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from '../testProducts'

test('orders arrivals by time even when seller timestamps have different offsets', async () => {
  writeStorage('products', [
    { ...testProducts[0], created_at: '2026-12-28T12:00:00+03:30' },
    { ...testProducts[1], created_at: '2026-12-28T09:00:00Z' },
  ])
  const { results } = await getProducts({ ordering: '-created_at', page_size: 1 })
  expect(results[0].id).toBe(testProducts[1].id)
})

test('returns one page of products and the count of all of them', async () => {
  const first = await getProducts({ page_size: 5 })
  const last = await getProducts({ page: 3, page_size: 5 })

  expect(first.count).toBe(12)
  expect(first.results).toHaveLength(5)
  expect(last.results).toHaveLength(2)
})

test('returns only discounted products', async () => {
  const { results } = await getProducts({ has_discount: true })

  expect(results.map((product) => product.id)).toEqual(['phone', 'speaker', 'earbuds', 'shoes'])
})

test('returns a product with all its variants by id', async () => {
  expect(await getProduct('phone')).toEqual(testProducts.find(({ id }) => id === 'phone'))
})

test('returns null when the product does not exist', async () => {
  expect(await getProduct('missing')).toBeNull()
})

test('counts and orders the selected category before pagination', async () => {
  const page = await getProducts({ category_id: 'mobile', ordering: '-created_at', page_size: 1 })
  expect(page.count).toBe(3)
  expect(page.results.map((item) => item.id)).toEqual(['charger'])
})
