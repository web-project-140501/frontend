import { useQuery } from '@tanstack/react-query'
import { getProducts } from './productsApi'

export function useProducts() {
  return useQuery({ queryKey: ['products'], queryFn: getProducts })
}
