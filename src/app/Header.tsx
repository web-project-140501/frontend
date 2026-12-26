import { UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { CartLink } from '@/features/cart/CartLink'
import styles from './Header.module.css'

export function Header() {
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
            src="/beloma-logo.svg"
            alt="بلوما"
            width={450}
            height={294}
            className={styles.logoImage}
          />
        </Link>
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
              <NavLink to="/seller" className={styles.link}>
                فروشنده شوید
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className={styles.actions}>
          <NavLink to="/login" className={styles.link}>
            ورود
          </NavLink>
          <NavLink to="/account" aria-label="حساب من" className={styles.link}>
            <UserRound size={24} aria-hidden="true" />
          </NavLink>
          <CartLink />
        </div>
      </div>
    </header>
  )
}
