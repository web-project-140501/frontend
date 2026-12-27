import { Button } from '@/shared/ui/Button'
import { useAuth } from '@/features/auth/api/useAuth'

export function LogoutButton() {
  const { logout } = useAuth()

  return <Button onClick={() => logout()}>خروج</Button>
}
