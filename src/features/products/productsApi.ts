import { mockCategories, mockProducts } from '@/shared/mock/products'
import type { Category, Product, ProductVariant } from '@/shared/types/models'
import { readStorage } from '@/shared/utils/storage'

export async function getProducts(): Promise<Product[]> {
  return readStorage<Product[]>('products', mockProducts)
}

export async function getCategories(): Promise<Category[]> {
  return readStorage<Category[]>('categories', mockCategories)
}

export async function findVariant(variantId: string): Promise<ProductVariant | undefined> {
  const products = await getProducts()
  return products.flatMap((product) => product.variants).find(({ id }) => id === variantId)
}
