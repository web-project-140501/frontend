import { LogIn, UserRound } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/api/useAuth'
import { CartLink } from '@/features/cart/components/CartLink'
import { CartPreview } from '@/features/cart/components/CartPreview'
import { useCartPreview } from '@/features/cart/hooks/useCartPreview'
import { useScrollingDown } from '@/shared/hooks/useScrollingDown'
import { ToastList } from '@/shared/ui/Toast'
import styles from './Header.module.css'
import { SearchForm } from './SearchForm'

// The last menu link depends on the user's role.
const roleLinks = {
  customer: { to: '/seller-application', label: 'فروشنده شوید' },
  seller: { to: '/seller', label: 'پنل فروشنده' },
  admin: { to: '/admin', label: 'پنل مدیر' },
}

export function Header() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const { isScrollingDown, hasTurnedHere } = useScrollingDown()
  const cartPreview = useCartPreview()
  const roleLink = roleLinks[user?.role ?? 'customer']

  const headerClasses = [
    styles.header,
    pathname === '/compare' && styles.comparison,
    isScrollingDown && styles.collapsed,
    hasTurnedHere && styles.animated,
  ]

  return (
    <header className={headerClasses.filter(Boolean).join(' ')} {...cartPreview.headerProps}>
      {cartPreview.isOpen && <div aria-hidden="true" className={styles.backdrop} />}
      <div className={styles.content}>
        <Link to="/" className={styles.logo}>
          <img
            src="/logomark/beloma-v9-rectangle.svg"
            alt=""
            width={256}
            height={256}
            className={styles.logoSymbol}
          />
          <img
            src="/wordmark/beloma-logo-no-kasra.svg"
            alt="بلوما"
            width={450}
            height={270}
            className={styles.logoImage}
          />
        </Link>
        <div className={styles.search}>
          <SearchForm />
        </div>
        <div className={styles.actions}>
          {user ? (
            <NavLink to="/account" aria-label="حساب من" title="حساب من" className={styles.link}>
              <UserRound size={20} aria-hidden="true" />
            </NavLink>
          ) : (
            <NavLink to="/login" className={`${styles.link} ${styles.loginLink}`}>
              <LogIn size={20} aria-hidden="true" className={styles.loginIcon} />
              ورود
            </NavLink>
          )}
          <div {...cartPreview.linkProps}>
            <CartLink />
          </div>
        </div>
      </div>
      <nav aria-label="منوی اصلی" className={styles.navigation}>
        <ul className={styles.links}>
          <li>
            <NavLink to="/products" className={styles.navigationLink}>
              کالاها
            </NavLink>
          </li>
          <li>
            <NavLink to="/showcase" className={styles.navigationLink}>
              تازه‌ها
            </NavLink>
          </li>
          <li>
            <Link to="/#discounted" className={styles.navigationLink}>
              تخفیف‌ها
            </Link>
          </li>
          <li>
            <NavLink to="/tickets" className={styles.navigationLink}>
              پشتیبانی
            </NavLink>
          </li>
          <li>
            <NavLink to={roleLink.to} className={styles.navigationLink}>
              {roleLink.label}
            </NavLink>
          </li>
        </ul>
      </nav>
      {cartPreview.isOpen && (
        <section aria-label="پیش‌نمایش سبد خرید" className={styles.cartPreview}>
          <CartPreview />
        </section>
      )}
      <ToastList className={styles.toasts} />
    </header>
  )
}
