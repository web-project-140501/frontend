import { mockCategories, mockProducts } from '@/shared/mock/products'
import type { Page } from '@/shared/types/api'
import type { Category, Product, ProductVariant } from '@/shared/types/models'
import { toEnglishDigits } from '@/shared/utils/digits'
import { paginate } from '@/shared/utils/paginate'
import { readStorage } from '@/shared/utils/storage'
import { getDiscountPercent, getMainVariant } from '@/features/products/utils/mainVariant'

export type ProductFilters = {
  q?: string
  min_price?: number
  max_price?: number
  category_id?: string
  is_suggested?: boolean
  has_discount?: boolean
  ordering?: '-created_at' | 'price' | '-price'
  page?: number
  page_size?: number
}

function readProducts() {
  return readStorage<Product[]>('products', mockProducts)
}

function searchable(text: string) {
  return text
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, toEnglishDigits)
    .replace(/[\s\u200c]/g, '')
}

// Phase 2: GET /api/products/
export async function getProducts(filters: ProductFilters = {}): Promise<Page<Product>> {
  let products = readProducts()

  const query = searchable(filters.q ?? '')
  if (query) products = products.filter((product) => searchable(product.title).includes(query))
  if (filters.category_id) {
    products = products.filter((product) => product.category_id === filters.category_id)
  }
  if (filters.is_suggested) {
    products = products.filter((product) => product.is_suggested)
  }
  if (filters.has_discount) {
    products = products.filter((product) => {
      const variant = getMainVariant(product)
      return variant && getDiscountPercent(variant) > 0
    })
  }
  const { min_price, max_price, ordering } = filters
  if (min_price !== undefined || max_price !== undefined) {
    products = products.filter((product) => {
      const price = getMainVariant(product)?.price
      return (
        price !== undefined &&
        (min_price === undefined || price >= min_price) &&
        (max_price === undefined || price <= max_price)
      )
    })
  }
  if (ordering === 'price' || ordering === '-price') {
    // Use the same price the customer sees on each card, including sold-out models.
    const prices = new Map(products.map((product) => [product, getMainVariant(product)?.price]))
    products = products.toSorted((a, b) => {
      const left = prices.get(a)
      const right = prices.get(b)
      if (left === undefined) return right === undefined ? 0 : 1
      if (right === undefined) return -1
      return ordering === 'price' ? left - right : right - left
    })
  }
  if (ordering === '-created_at') {
    products = products.toSorted((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  }

  return paginate(products, filters.page, filters.page_size)
}

// Phase 2: GET /api/products/<product id>/
export async function getProduct(productId: string): Promise<Product | null> {
  return readProducts().find((product) => product.id === productId) ?? null
}

// Phase 2: GET /api/categories/
export async function getCategories(): Promise<Category[]> {
  return readStorage<Category[]>('categories', mockCategories)
}

// Phase 1 only: other *Api.ts files use it to build answers the server gives in phase 2.
export function findVariant(
  variantId: string,
): { product: Product; variant: ProductVariant } | undefined {
  for (const product of readProducts()) {
    const variant = product.variants.find(({ id }) => id === variantId)
    if (variant) return { product, variant }
  }
}

export const comparisonLimit = 4

export function comparisonIds(ids: string[]) {
  return [...new Set(ids.filter((id) => id.trim()))].slice(0, comparisonLimit)
}

// Phase 2: GET /api/products/compare/
export async function getComparison(ids: string[]) {
  const selected = comparisonIds(ids)
  const products = readProducts()
  const items = selected.flatMap((id) => {
    const product = products.find((item) => item.id === id)
    if (!product) return []
    return [{ product, variant: getMainVariant(product) }]
  })
  const prices = items.flatMap(({ variant }) => (variant ? [variant.price] : []))
  const lowest = Math.min(...prices)
  return {
    missing: selected.length - items.length,
    items: items.map((item) => ({
      ...item,
      difference: item.variant && prices.length > 1 ? item.variant.price - lowest : null,
    })),
  }
}

export type ComparisonItem = Awaited<ReturnType<typeof getComparison>>['items'][number]
