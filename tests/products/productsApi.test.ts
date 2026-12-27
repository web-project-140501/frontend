import { expect, test } from 'vitest'
import { getProducts } from '@/features/products/api/productsApi'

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
