import { keepPreviousData, useIsMutating, useMutation, useQuery } from '@tanstack/react-query'
import { checkDiscountCode, getCheckout, type CheckoutChoices } from './checkoutApi'

const checkCodeKey = ['check-discount-code']

export function useCheckout(choices: CheckoutChoices) {
  const { data, isError, refetch, isPlaceholderData } = useQuery({
    // Starts with the key of the cart, because every change of the cart changes the totals.
    queryKey: ['cart', 'checkout', choices],
    queryFn: () => getCheckout(choices),
    // The old totals stay until the new ones arrive.
    placeholderData: keepPreviousData,
  })
  const isCheckingCode = useIsMutating({ mutationKey: checkCodeKey }) > 0

  return { checkout: data, isError, refetch, isUpdating: isPlaceholderData || isCheckingCode }
}

export function useCheckDiscountCode() {
  return useMutation({ mutationKey: checkCodeKey, mutationFn: checkDiscountCode })
}
