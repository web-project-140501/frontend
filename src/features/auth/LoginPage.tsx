import { Navigate, useLocation } from 'react-router'
import { mockUsers } from '@/shared/mock/users'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Spinner } from '@/shared/ui/Spinner'
import { useAuth } from './api/useAuth'

const demoAccounts = [
  { email: 'customer@example.com', label: 'ورود با حساب مشتری' },
  { email: 'seller@example.com', label: 'ورود با حساب فروشنده' },
  { email: 'admin@example.com', label: 'ورود با حساب مدیر' },
]

// Task A5 adds the real form. The demo buttons stay, so every role can be checked.
export function LoginPage() {
  const { user, isLoading, login, loginError } = useAuth()
  const location = useLocation()

  if (isLoading) return <Spinner />
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />

  function loginWithDemo(email: string) {
    const account = mockUsers.find((item) => item.email === email)
    if (account) login({ email, password: account.password })
  }

  return (
    <EmptyState title="ورود" description="فعلاً با یکی از حساب‌های آماده وارد شوید.">
      {demoAccounts.map(({ email, label }) => (
        <Button key={email} onClick={() => loginWithDemo(email)}>
          {label}
        </Button>
      ))}
      {loginError && <p role="alert">{loginError.message}</p>}
    </EmptyState>
  )
}
