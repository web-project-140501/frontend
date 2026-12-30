import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getMySellerApplications,
  getSellerApplications,
  reviewSellerApplication,
  submitSellerApplication,
  type SellerApplicationFilters,
} from './sellerApplicationsApi'

export function useMySellerApplications() {
  return useQuery({
    queryKey: ['seller-applications', 'me'],
    queryFn: getMySellerApplications,
  })
}

export function useSubmitSellerApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: submitSellerApplication,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['seller-applications'] })
    },
  })
}

export function useSellerApplications(filters: SellerApplicationFilters = {}) {
  return useQuery({
    queryKey: ['seller-applications', filters],
    queryFn: () => getSellerApplications(filters),
  })
}

export function useReviewSellerApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reviewSellerApplication,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['seller-applications'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
        queryClient.invalidateQueries({ queryKey: ['current-user'] }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
      ])
    },
  })
}
