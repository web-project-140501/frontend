import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getCategories,
  getProduct,
  getProducts,
  getComparison,
  type ProductFilters,
} from './productsApi'

// Invalidating ['products'] refreshes both lists and product details.
export function useProducts(filters: ProductFilters = {}, { keepResults = false } = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters),
    placeholderData: keepResults ? keepPreviousData : undefined,
  })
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

export function useComparison(ids: string[]) {
  return useQuery({
    queryKey: ['products', 'compare', ids],
    queryFn: () => getComparison(ids),
    enabled: ids.length > 0,
  })
}
