import { useQuery } from '@tanstack/react-query'
import { getCategories, getProduct, getProducts, type ProductFilters } from './productsApi'

// Invalidating ['products'] refreshes both lists and product details.
export function useProducts(filters: ProductFilters = {}) {
  return useQuery({ queryKey: ['products', filters], queryFn: () => getProducts(filters) })
}

export function useProduct(productId: string) {
  return useQuery({
    queryKey: ['products', 'detail', productId],
    queryFn: () => getProduct(productId),
  })
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories })
}
