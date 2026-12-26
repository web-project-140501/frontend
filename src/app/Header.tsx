import { ShoppingBag, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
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
        <nav aria-label="منوی اصلی">
          <ul className={styles.links}>
            <li>
              <NavLink to="/products" className={styles.link}>
                کالاها
              </NavLink>
            </li>
            <li>
              <NavLink to="/login" className={styles.link}>
                ورود
              </NavLink>
            </li>
            <li>
              <NavLink to="/cart" aria-label="سبد خرید" className={styles.link}>
                <ShoppingBag size={22} aria-hidden="true" />
              </NavLink>
            </li>
            <li>
              <NavLink to="/account" aria-label="حساب من" className={styles.link}>
                <UserRound size={22} aria-hidden="true" />
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
