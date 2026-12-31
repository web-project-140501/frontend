import { Link } from 'react-router'
import { Price } from '@/features/products/components/Price'
import type { CartLine } from '@/shared/types/models'
import { Toman } from '@/shared/ui/Toman'
import { CartItemQuantity } from './CartItemQuantity'
import styles from './CartItemRow.module.css'

type CartItemRowProps = {
  item: CartLine
  onValidityChange: (valid: boolean) => void
  onRemoved: () => void
}

export function CartItemRow({ item, onRemoved, onValidityChange }: CartItemRowProps) {
  const { title, variant_name, quantity, price, original_price, stock } = item
  const soldOut = stock <= 0

  return (
    <li className={styles.row}>
      <img
        src={item.image || '/product-placeholder.svg'}
        alt=""
        width={96}
        height={96}
        className={styles.image}
      />
      <div className={styles.info}>
        <h3 className={styles.title}>
          <Link to={`/products/${item.product_id}`}>{title}</Link>
        </h3>
        <p className={styles.variant}>{variant_name}</p>
        {quantity > 1 && !soldOut && (
          <p className={styles.variant}>
            هر عدد <Toman amount={price} />
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <CartItemQuantity item={item} onValidityChange={onValidityChange} onRemoved={onRemoved} />
      </div>

      {!soldOut && (
        <div className={styles.price}>
          <Price
            amount={price * quantity}
            originalAmount={original_price === null ? null : original_price * quantity}
          />
        </div>
      )}
    </li>
  )
}
