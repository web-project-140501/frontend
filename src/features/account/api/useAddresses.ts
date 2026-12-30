import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
  type AddressInput,
} from './addressesApi'

const addressesQueryKey = ['addresses']

export function useAddresses() {
  return useQuery({ queryKey: addressesQueryKey, queryFn: getAddresses })
}

export function useSaveAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    // Without an id it is a new address.
    mutationFn: ({ addressId, input }: { addressId?: string; input: AddressInput }) =>
      addressId ? updateAddress(addressId, input) : addAddress(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  })
}

export function useDeleteAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  })
}
