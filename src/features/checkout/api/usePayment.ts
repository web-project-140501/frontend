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
  return useMutation({
    mutationFn: async ({ choices, failedOrderId, succeeds }: Payment) =>
      payOrder(failedOrderId ?? (await createOrder(choices)).id, succeeds),
    // Also after an error, because then the stock or the code on the page is old.
    onSettled: () => {
      for (const queryKey of [['cart'], ['products'], ['orders']]) {
        queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
