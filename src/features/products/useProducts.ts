import { useQuery } from '@tanstack/react-query'
import { getCategories, getProducts } from './productsApi'

export function useProducts() {
  return useQuery({ queryKey: ['products'], queryFn: getProducts })
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories })
}
