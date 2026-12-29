import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createSellerProduct,
  getSellerProducts,
  type SellerProductFilters,
} from './sellerProductsApi'

export function useSellerProducts(filters: SellerProductFilters = {}) {
  return useQuery({
    queryKey: ['seller-products', filters],
    queryFn: () => getSellerProducts(filters),
  })
}

export function useCreateSellerProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createSellerProduct,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['seller-products'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ])
    },
  })
}
