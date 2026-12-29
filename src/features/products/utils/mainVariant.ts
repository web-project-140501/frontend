import type { Product, ProductVariant } from '@/shared/types/models'

// The variant shown on the product card: the cheapest one, in stock if possible.
export function getMainVariant({ variants }: Product): ProductVariant | undefined {
  const available = variants.filter((variant) => variant.stock > 0)
  const choices = available.length > 0 ? available : variants
  return choices.toSorted((a, b) => a.price - b.price)[0]
}

export function getDiscountPercent({
  price,
  original_price,
}: Pick<ProductVariant, 'price' | 'original_price'>) {
  if (original_price === null || original_price <= price) return 0
  return Math.round((1 - price / original_price) * 100)
}
