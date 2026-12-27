import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addToCart, getCart } from './cartApi'

const cartQueryKey = ['cart']

export function useCart() {
  const queryClient = useQueryClient()
  const { data: items = [] } = useQuery({ queryKey: cartQueryKey, queryFn: getCart })
  const addMutation = useMutation({
    mutationFn: (variantId: string) => addToCart(variantId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cartQueryKey }),
  })

  return {
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    getQuantity: (variantId: string) =>
      items.find((item) => item.variant_id === variantId)?.quantity ?? 0,
    addToCart: addMutation.mutate,
  }
}
