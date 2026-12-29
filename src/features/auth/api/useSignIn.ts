import { useMutation, useQueryClient } from '@tanstack/react-query'
import { moveGuestCartToUser } from '@/features/cart/api/cartApi'
import type { Role } from '@/shared/types/models'
import { login, loginDemo, register, type LoginInput, type RegisterInput } from './authApi'

type Credentials = LoginInput | RegisterInput | { demo: Role }

// All three entry points must transfer the guest cart before redirecting.
export function useSignIn() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Credentials) => {
      if ('demo' in input) return loginDemo(input.demo)
      return 'name' in input ? register(input) : login(input)
    },
    onSuccess: async () => {
      await moveGuestCartToUser()
      await client.invalidateQueries()
    },
  })
}
