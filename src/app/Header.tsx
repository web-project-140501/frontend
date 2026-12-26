import { UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { CartLink } from '@/features/cart/CartLink'
import styles from './Header.module.css'
import { SearchForm } from './SearchForm'

// The last menu link depends on the user's role.
const roleLinks = {
  customer: { to: '/seller-application', label: 'فروشنده شوید' },
  seller: { to: '/seller', label: 'پنل فروشنده' },
  admin: { to: '/admin', label: 'پنل مدیر' },
}

export function Header() {
  const { user, logout } = useAuth()
  const roleLink = roleLinks[user?.role ?? 'customer']

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Link to="/" className={styles.logo}>
          <img
            src="/beloma-v8-right-angle.svg"
            alt=""
            width={256}
            height={256}
            className={styles.logoSymbol}
          />
          <img
            src="/beloma-logo-no-kasra.svg"
            alt="بلوما"
            width={450}
            height={270}
            className={styles.logoImage}
          />
        </Link>
        <div className={styles.search}>
          <SearchForm />
        </div>
        <nav aria-label="منوی اصلی" className={styles.navigation}>
          <ul className={styles.links}>
            <li>
              <NavLink to="/products" className={styles.link}>
                کالاها
              </NavLink>
            </li>
            <li>
              <Link to="/#new" className={styles.link}>
                تازه‌ها
              </Link>
            </li>
            <li>
              <Link to="/#discounted" className={styles.link}>
                تخفیف‌ها
              </Link>
            </li>
            <li>
              <NavLink to="/tickets" className={styles.link}>
                پشتیبانی
              </NavLink>
            </li>
            <li>
              <NavLink to={roleLink.to} className={styles.link}>
                {roleLink.label}
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className={styles.actions}>
          {user ? (
            <button type="button" onClick={() => logout()} className={styles.link}>
              خروج
            </button>
          ) : (
            <NavLink to="/login" className={styles.link}>
              ورود
            </NavLink>
          )}
          <NavLink to="/account" aria-label="حساب من" className={styles.link}>
            <UserRound size={24} aria-hidden="true" />
          </NavLink>
          <CartLink />
        </div>
      </div>
    </header>
  )
}
