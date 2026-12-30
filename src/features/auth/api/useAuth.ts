import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCurrentUser, logout } from './authApi'

export function useAuth() {
  const queryClient = useQueryClient()
  const { data: user = null, isPending } = useQuery({
    queryKey: ['current-user'],
    queryFn: getCurrentUser,
  })

  // Another user has other data, so everything is loaded again.
  const reloadAll = () => queryClient.invalidateQueries()
  const logoutMutation = useMutation({ mutationFn: logout, onSuccess: reloadAll })

  return {
    user,
    isLoading: isPending,
    logout: logoutMutation.mutate,
  }
}
