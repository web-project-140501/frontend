import { useMutation, useQueryClient } from '@tanstack/react-query'
import { moveGuestCartToUser } from '@/features/cart/api/cartApi'
import type { Role } from '@/shared/types/models'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/utils/ApiError'
import { login, loginDemo, register, type LoginInput, type RegisterInput } from './authApi'

type Credentials = LoginInput | RegisterInput | { demo: Role }

// All three entry points must transfer the guest cart before redirecting.
export function useSignIn() {
  const client = useQueryClient()
  const { toast } = useToast()
  return useMutation({
    mutationFn: (input: Credentials) => {
      if ('demo' in input) return loginDemo(input.demo)
      return 'name' in input ? register(input) : login(input)
    },
    onSuccess: async () => {
      // The account is already signed in even if its cart could not be saved.
      try {
        await moveGuestCartToUser()
      } catch (error) {
        toast({
          variant: 'warning',
          title: 'وارد حساب شدید',
          description:
            error instanceof ApiError ? error.message : 'سبد مهمان منتقل نشد. دوباره وارد شوید.',
          durationMs: 10000,
        })
      }
      await client.invalidateQueries()
    },
  })
}
