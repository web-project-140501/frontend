import { mockCategories, mockProducts } from '@/shared/mock/products'
import type { Page } from '@/shared/types/api'
import type { Category, Product, ProductVariant } from '@/shared/types/models'
import { paginate } from '@/shared/utils/paginate'
import { readStorage } from '@/shared/utils/storage'
import { getDiscountPercent, getMainVariant } from '@/features/products/utils/mainVariant'

// Task A8 adds search, price range and the other orders here.
export type ProductFilters = {
  category_id?: string
  is_suggested?: boolean
  has_discount?: boolean
  ordering?: '-created_at'
  page?: number
  page_size?: number
}

function readProducts() {
  return readStorage<Product[]>('products', mockProducts)
}

// Phase 2: GET /api/products/
export async function getProducts(filters: ProductFilters = {}): Promise<Page<Product>> {
  let products = readProducts()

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
  if (filters.ordering === '-created_at') {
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
