import { expect, test } from 'vitest'
import { getProduct, getProducts } from '@/features/products/api/productsApi'
import { testProducts } from '../testProducts'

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
