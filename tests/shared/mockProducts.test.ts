import { expect, test } from 'vitest'
import { mockProducts } from '@/shared/mock/products'

// The product page trusts these rules. The seller form and later the server must check them.
test.each(mockProducts)('the variant options of $id are valid', ({ colors, variants }) => {
  const types = variants.map(({ options = {} }) => Object.keys(options).sort().join())
  expect(new Set(types).size).toBe(1)
  if (!types[0]) return

  const choices = variants.map(({ options }) => `${options?.color}|${options?.size}`)
  expect(new Set(choices).size).toBe(variants.length)

  const names = colors.map(({ name }) => name)
  for (const { options } of variants) {
    if (options?.color) expect(names).toContain(options.color)
  }
})
