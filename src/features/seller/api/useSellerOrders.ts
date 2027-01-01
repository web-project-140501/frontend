import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getSellerOrders,
  getSellerReturns,
  getSellerSalesReport,
  updateSellerPackageStatus,
  type SellerOrderFilters,
  type SellerReturnFilters,
} from './sellerOrdersApi'

export function useSellerOrders(filters: SellerOrderFilters = {}) {
  return useQuery({
    queryKey: ['orders', 'seller', filters],
    queryFn: () => getSellerOrders(filters),
  })
}

export function useUpdateSellerPackageStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateSellerPackageStatus,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ])
    },
  })
}

export function useSellerSalesReport() {
  return useQuery({
    queryKey: ['orders', 'seller-report'],
    queryFn: getSellerSalesReport,
  })
}

export function useSellerReturns(filters: SellerReturnFilters = {}) {
  return useQuery({
    queryKey: ['return_requests', 'seller', filters],
    queryFn: () => getSellerReturns(filters),
  })
}
