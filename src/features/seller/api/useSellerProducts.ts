import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  getSellerProducts,
  updateSellerProduct,
  type SellerProductFilters,
  type SellerProductInput,
} from './sellerProductsApi'

export function useSellerProducts(filters: SellerProductFilters = {}) {
  return useQuery({
    queryKey: ['seller-products', filters],
    queryFn: () => getSellerProducts(filters),
  })
}

export function useSellerProduct(productId?: string) {
  return useQuery({
    queryKey: ['seller-products', productId],
    queryFn: () => getSellerProduct(productId!),
    enabled: Boolean(productId),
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

export function useUpdateSellerProduct(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SellerProductInput) => updateSellerProduct(productId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['seller-products'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
      ])
    },
  })
}

export function useDeleteSellerProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteSellerProduct,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['seller-products'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
      ])
    },
  })
}
