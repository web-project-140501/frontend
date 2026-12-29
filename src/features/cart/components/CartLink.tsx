import { ShoppingCart } from 'lucide-react'
import { NavLink } from 'react-router'
import styles from './CartLink.module.css'
import { useCart } from '@/features/cart/api/useCart'

const maxVisibleCount = 99

function formatCount(count: number) {
  return count > maxVisibleCount
    ? `${maxVisibleCount.toLocaleString('fa-IR')}+`
    : count.toLocaleString('fa-IR')
}

export function CartLink() {
  const { count } = useCart()
  const countLabel = `${count.toLocaleString('fa-IR')} کالا`

  return (
    <>
      <NavLink
        to="/cart"
        aria-label={count > 0 ? `سبد خرید، ${countLabel}` : 'سبد خرید'}
        className={styles.link}
      >
        <ShoppingCart size={20} aria-hidden="true" />
        {count > 0 && (
          <span key={count} aria-hidden="true" className={styles.bubble}>
            {formatCount(count)}
          </span>
        )}
      </NavLink>
      <span role="status" className="visually-hidden">
        {count > 0 && `${countLabel} در سبد خرید`}
      </span>
    </>
  )
}
