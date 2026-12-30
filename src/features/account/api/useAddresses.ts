import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addAddress, getAddresses } from './addressesApi'

const addressesQueryKey = ['addresses']

export function useAddresses() {
  return useQuery({ queryKey: addressesQueryKey, queryFn: getAddresses })
}

export function useAddAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addAddress,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: addressesQueryKey }),
  })
}
