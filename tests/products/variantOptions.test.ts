import { expect, test, vi } from 'vitest'
import { getOptionRows } from '@/features/products/utils/variantOptions'
import type { ProductVariant } from '@/shared/types/models'

// A third type, to test more than two rows.
vi.mock('@/shared/types/options', () => ({ optionTypes: ['color', 'ram', 'size'] }))

function variant(
  id: string,
  options?: Record<string, string | undefined>,
  stock = 1,
): ProductVariant {
  return { id, name: id, options, stock, price: 1000, original_price: null }
}

test('chooses a variant in stock when the new color does not have the same size', () => {
  const variants = [
    variant('1', { color: 'مشکی', size: '۴۵' }),
    variant('2', { color: 'کرم', size: '۴۱' }, 0),
    variant('3', { color: 'کرم', size: '۴۲' }),
  ]
  const [color] = getOptionRows(variants, variants[0])
  expect(color.values[1]).toEqual({ value: 'کرم', variantId: '3', soldOut: false })
})

test('each of three rows follows the rows above it', () => {
  const variants = [
    variant('1', { color: 'مشکی', ram: '۸', size: '۱۲۸' }),
    variant('2', { color: 'مشکی', ram: '۸', size: '۲۵۶' }),
    variant('3', { color: 'مشکی', ram: '۱۲', size: '۵۱۲' }),
    variant('4', { color: 'آبی', ram: '۱۲', size: '۲۵۶' }),
    variant('5', { color: 'آبی', ram: '۸', size: '۵۱۲' }),
  ]
  const rows = getOptionRows(variants, variants[1])
  expect(rows.map(({ values }) => values.map(({ value }) => value))).toEqual([
    ['مشکی', 'آبی'],
    ['۸', '۱۲'],
    ['۱۲۸', '۲۵۶'],
  ])
  // Blue has no ۸ with ۲۵۶, so the higher row wins and the RAM stays.
  expect(rows[0].values[1].variantId).toBe('5')
})

test('makes no rows without options', () => {
  const variants = [variant('1'), variant('2')]
  expect(getOptionRows(variants, variants[0])).toEqual([])
})
