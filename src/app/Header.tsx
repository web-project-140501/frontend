import { Link, NavLink } from 'react-router'
import styles from './Header.module.css'

const links = [
  { to: '/products', label: 'کالاها' },
  { to: '/cart', label: 'سبد خرید' },
  { to: '/account', label: 'حساب من' },
  { to: '/login', label: 'ورود' },
]

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Link to="/" className={styles.logo}>
          آنلاین‌شاپ
        </Link>
        <nav aria-label="منوی اصلی">
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={styles.link}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
