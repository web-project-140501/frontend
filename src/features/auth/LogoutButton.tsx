import { Button } from '@/shared/ui/Button'
import { useAuth } from './useAuth'

export function LogoutButton() {
  const { logout } = useAuth()

  return <Button onClick={() => logout()}>خروج</Button>
}
