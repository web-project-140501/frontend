import { Link } from 'react-router'
import { EmptyState } from '@/shared/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState title="صفحه پیدا نشد" description="نشانی واردشده درست نیست.">
      <Link to="/">بازگشت به خانه</Link>
    </EmptyState>
  )
}
