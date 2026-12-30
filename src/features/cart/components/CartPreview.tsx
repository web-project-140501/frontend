import { Link } from 'react-router'
import { useCart } from '@/features/cart/api/useCart'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Toman } from '@/shared/ui/Toman'
import { CartItemQuantity } from './CartItemQuantity'
import styles from './CartPreview.module.css'

export function CartPreview() {
  const { items, count } = useCart()

  return (
    <div className={styles.preview}>
      {items.length === 0 ? (
        <p className={styles.empty}>سبد شما خالی است.</p>
      ) : (
        <>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.variant_id} className={styles.item}>
                <img
                  src={item.image || '/product-placeholder.svg'}
                  alt=""
                  width={56}
                  height={56}
                  className={styles.image}
                />
                <div className={styles.info}>
                  <Link to={`/products/${item.product_id}`} className={styles.title}>
                    {item.title}
                  </Link>
                  <p className={styles.muted}>{item.variant_name}</p>
                </div>
                <CartItemQuantity item={item} />
                <strong className={styles.price}>
                  <Toman amount={item.price * item.quantity} />
                </strong>
              </li>
            ))}
          </ul>
          <div className={styles.footer}>
            <p>{count.toLocaleString('fa-IR')} کالا در سبد</p>
            <ButtonLink to="/cart">مشاهدهٔ سبد</ButtonLink>
          </div>
        </>
      )}
    </div>
  )
}
