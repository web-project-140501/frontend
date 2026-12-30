import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import type { CartLine } from '@/shared/types/models'
import { useToast } from '@/shared/ui/useToast'

const queryKey = ['cart']

export function useProductCart(variantId: string) {
  const client = useQueryClient()
  const { toast } = useToast()
  // Share the cart cache with the header and wait for it before choosing a quantity.
  const cart = useQuery({ queryKey, queryFn: getCart })
  const inCart = cart.data?.find((item) => item.variant_id === variantId)?.quantity ?? 0
  const add = useMutation({
    mutationFn: (quantity: number) => addToCart(variantId, quantity),
    onSuccess: async (_, quantity) => {
      await client.invalidateQueries({ queryKey })
      const updated = client.getQueryData<CartLine[]>(queryKey)
      const actual = updated?.find((item) => item.variant_id === variantId)?.quantity ?? 0
      // Stock can change between opening this page and adding the product.
      if (actual < inCart + quantity) {
        await client.invalidateQueries({ queryKey: ['products'] })
        toast({
          variant: 'warning',
          description: 'موجودی کالا تغییر کرد. تعداد داخل سبد را بررسی کنید.',
        })
      } else {
        toast({ variant: 'success', description: 'کالا به سبد خرید اضافه شد.' })
      }
    },
  })
  return { cart, inCart, add }
}
