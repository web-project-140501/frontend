import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addToWishlist, getWishlist, removeFromWishlist } from './wishlistApi'

const wishlistQueryKey = ['wishlist']

export function useWishlist() {
  const queryClient = useQueryClient()
  const { data: items = [] } = useQuery({ queryKey: wishlistQueryKey, queryFn: getWishlist })
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: wishlistQueryKey })
  const addMutation = useMutation({ mutationFn: addToWishlist, onSuccess })
  const removeMutation = useMutation({ mutationFn: removeFromWishlist, onSuccess })

  return {
    isInWishlist: (productId: string) => items.some((item) => item.product_id === productId),
    addToWishlist: addMutation.mutate,
    removeFromWishlist: removeMutation.mutate,
  }
}
