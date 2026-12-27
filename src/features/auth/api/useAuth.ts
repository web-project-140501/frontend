import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { moveGuestCartToUser } from '@/features/cart/api/cartApi'
import { getCurrentUser, login, logout } from './authApi'

export function useAuth() {
  const queryClient = useQueryClient()
  const { data: user = null, isPending } = useQuery({
    queryKey: ['current-user'],
    queryFn: getCurrentUser,
  })

  // Another user has other data, so everything is loaded again.
  const reloadAll = () => queryClient.invalidateQueries()
  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: async () => {
      await moveGuestCartToUser()
      await reloadAll()
    },
  })
  const logoutMutation = useMutation({ mutationFn: logout, onSuccess: reloadAll })

  return {
    user,
    isLoading: isPending,
    login: loginMutation.mutate,
    loginError: loginMutation.error,
    logout: logoutMutation.mutate,
  }
}
