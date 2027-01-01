import { useMutation } from '@tanstack/react-query'
import { requestPasswordReset } from './authApi'

export function usePasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset })
}
