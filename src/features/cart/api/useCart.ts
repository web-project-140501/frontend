import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addToCart, getCart, removeFromCart, setQuantity } from './cartApi'

const cartQueryKey = ['cart']

export function useCart() {
  const queryClient = useQueryClient()
  const {
    data: items = [],
    isPending,
    isError,
    refetch,
  } = useQuery({ queryKey: cartQueryKey, queryFn: getCart })
  const refresh = () => queryClient.invalidateQueries({ queryKey: cartQueryKey })
  const addMutation = useMutation({
    mutationFn: (variantId: string) => addToCart(variantId),
    onSuccess: refresh,
  })
  // Also after an error, because then the stock on the page is old.
  const quantityMutation = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      setQuantity(variantId, quantity),
    onSettled: refresh,
  })
  const removeMutation = useMutation({ mutationFn: removeFromCart, onSettled: refresh })

  return {
    items,
    isPending,
    isError,
    refetch,
    count: items.reduce((total, item) => total + item.quantity, 0),
    getQuantity: (variantId: string) =>
      items.find((item) => item.variant_id === variantId)?.quantity ?? 0,
    addToCart: addMutation.mutate,
    setQuantity: quantityMutation.mutate,
    // A promise, because the row that asked for it is gone when it ends.
    removeFromCart: removeMutation.mutateAsync,
  }
}
