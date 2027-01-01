import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createOrder, payOrder, type CheckoutChoices } from './checkoutApi'

type Payment = {
  choices: CheckoutChoices
  revision: string
  // An order whose payment failed is paid again, instead of making a second one.
  failedOrderId?: string
  succeeds: boolean
}

export function usePayment() {
  const queryClient = useQueryClient()
  const pending = useRef<{ key: string; id: string } | null>(null)
  return useMutation({
    mutationFn: async ({ failedOrderId, succeeds, ...request }: Payment) => {
      // If the payment write fails, keep the pending id for the same checkout.
      const key = JSON.stringify(request)
      const retryId = pending.current?.key === key ? pending.current.id : undefined
      const id = failedOrderId ?? retryId ?? (await createOrder(request.choices)).id
      pending.current = { key, id }
      const result = await payOrder(id, succeeds)
      pending.current = null
      return result
    },
    // Also after an error, because then the stock or the code on the page is old.
    onSettled: () => {
      for (const queryKey of [
        ['cart'],
        ['products'],
        ['orders'],
        ['discount_codes'],
        ['notifications'],
      ]) {
        queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
