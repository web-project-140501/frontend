import { useQuery } from '@tanstack/react-query'
import { getAdminEvents, type AdminEventFilters } from './adminHistoryApi'

export function useAdminHistory(filters: AdminEventFilters = {}) {
  return useQuery({
    queryKey: ['admin-events', filters],
    queryFn: () => getAdminEvents(filters),
  })
}
