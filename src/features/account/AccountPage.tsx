import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { EmptyState } from '@/shared/ui/EmptyState'

export function AccountPage() {
  return (
    <EmptyState title="حساب من" description="این صفحه هنوز ساخته نشده است.">
      <LogoutButton />
    </EmptyState>
  )
}
