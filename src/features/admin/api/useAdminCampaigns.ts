import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createCampaign,
  getCampaigns,
  getCampaignTargets,
  updateCampaign,
  type CampaignFilters,
  type CampaignInput,
} from './adminCampaignsApi'

export function useAdminCampaigns(filters: CampaignFilters = {}) {
  return useQuery({
    queryKey: ['campaigns', filters],
    queryFn: () => getCampaigns(filters),
  })
}

export function useCampaignTargets() {
  return useQuery({
    queryKey: ['campaign-targets'],
    queryFn: getCampaignTargets,
  })
}

export function useCreateCampaign() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: ['admin-events'] })
    },
  })
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CampaignInput }) => updateCampaign(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: ['admin-events'] })
    },
  })
}
