import { useQuery } from '@tanstack/react-query'
import { getCartTotals } from './cartApi'

// The key starts with the key of the cart, so every change of the cart updates the totals too.
export function useCartTotals() {
  return useQuery({ queryKey: ['cart', 'totals'], queryFn: getCartTotals })
}
