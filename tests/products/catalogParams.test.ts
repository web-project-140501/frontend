import { expect, test } from 'vitest'
import { readCatalog, readRange, updateCatalog } from '@/features/products/utils/catalogParams'

test('reads Persian and Arabic digits and allows open or zero price limits', () => {
  expect(readRange(' ۰ ', '١٢٣')).toEqual({ min: 0, max: 123, errors: {} })
  expect(readRange('۵', '')).toEqual({ min: 5, max: undefined, errors: {} })
  expect(readRange('', '۰').max).toBe(0)
})

test.each(['-۵', '۳٫۱', '1a', '999999999999999999999'])('rejects %s as a price', (value) => {
  expect(readRange(value, '').errors.min).toBeTruthy()
})

test('ignores invalid URL ranges, sort modes and pages', () => {
  expect(readRange('۱۰', '۱').errors.max).toBeTruthy()
  expect(readCatalog(new URLSearchParams('page=-3&order=no&min=50&max=5'))).toMatchObject({
    min_price: undefined,
    max_price: undefined,
    ordering: undefined,
    page: 1,
  })
})

test('changing the order resets pagination without losing filters or selections', () => {
  const params = new URLSearchParams('page=2&category=audio&compare=a&compare=b')
  const next = updateCatalog(params, { order: '-price', min: 0 })
  expect(next.getAll('compare')).toEqual(['a', 'b'])
  expect(readCatalog(next)).toMatchObject({
    category_id: 'audio',
    ordering: '-price',
    min_price: 0,
    page: 1,
  })
  expect(params.get('page')).toBe('2')
})
