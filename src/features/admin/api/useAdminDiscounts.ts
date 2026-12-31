import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createDiscountCode,
  getDiscountCodes,
  setDiscountCodeActive,
  updateDiscountCode,
  type DiscountCodeFilters,
  type DiscountCodeInput,
} from './adminDiscountsApi'

export function useAdminDiscounts(filters: DiscountCodeFilters = {}) {
  return useQuery({
    queryKey: ['discount-codes', filters],
    queryFn: () => getDiscountCodes(filters),
  })
}

export function useCreateDiscountCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDiscountCode,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discount-codes'] })
      queryClient.invalidateQueries({ queryKey: ['admin-events'] })
    },
  })
}

export function useUpdateDiscountCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DiscountCodeInput }) =>
      updateDiscountCode(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discount-codes'] })
      queryClient.invalidateQueries({ queryKey: ['admin-events'] })
    },
  })
}

export function useSetDiscountCodeActive() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setDiscountCodeActive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discount-codes'] })
      queryClient.invalidateQueries({ queryKey: ['admin-events'] })
    },
  })
}
