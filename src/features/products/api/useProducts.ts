import { useQuery } from '@tanstack/react-query'
import { getCategories, getProducts, type ProductFilters } from './productsApi'

// Invalidating ['products'] reloads the lists of all filters.
export function useProducts(filters: ProductFilters = {}) {
  return useQuery({ queryKey: ['products', filters], queryFn: () => getProducts(filters) })
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories })
}
