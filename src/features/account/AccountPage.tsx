import { ChevronLeft, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/features/auth/api/useAuth'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { Card } from '@/shared/ui/Card'
import { ProfileForm } from './components/ProfileForm'
import styles from './AccountPage.module.css'

export function AccountPage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <Card className={styles.page}>
      <div className={styles.header}>
        <h1>حساب من</h1>
        <LogoutButton />
      </div>
      <ProfileForm key={user.id} user={user} />
      <nav aria-label="بخش‌های حساب">
        <Link to="/account/addresses" className={styles.link}>
          <MapPin size={20} aria-hidden="true" />
          نشانی‌ها
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
      </nav>
    </Card>
  )
}
