import { Link, Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '@/shared/types/models'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Spinner } from '@/shared/ui/Spinner'
import { useAuth } from '@/features/auth/api/useAuth'

// Wraps routes that need a signed-in user. With `role`, only that role can enter.
export function RequireUser({ role }: { role?: Role }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <Spinner />

  if (!user) {
    const from = location.pathname + location.search
    return <Navigate to="/login" replace state={{ from }} />
  }

  if (role && user.role !== role) {
    return (
      <EmptyState title="دسترسی ندارید" description="این بخش برای حساب شما باز نیست.">
        <Link to="/">بازگشت به خانه</Link>
      </EmptyState>
    )
  }

  return <Outlet />
}
