import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Price } from '@/features/products/components/Price'
import type { CartLine } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { QuantityInput } from '@/shared/ui/QuantityInput'
import { Toman } from '@/shared/ui/Toman'
import styles from './CartItemRow.module.css'

type CartItemRowProps = {
  item: CartLine
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export function CartItemRow({ item, onQuantityChange, onRemove }: CartItemRowProps) {
  const { title, variant_name, quantity, price, original_price, stock } = item
  const name = `${title}، ${variant_name}`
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
        {soldOut ? (
          <>
            <Badge variant="danger">ناموجود</Badge>
            <button
              type="button"
              aria-label={`حذف ${name}`}
              onClick={onRemove}
              className={styles.remove}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </>
        ) : (
          <div className={styles.quantity}>
            <QuantityInput
              variant="filled"
              label={`تعداد ${name}`}
              onRemove={onRemove}
              removeLabel={`حذف ${name}`}
              value={quantity}
              max={stock}
              onChange={onQuantityChange}
              // The stock can drop after the item was added.
              error={
                quantity > stock
                  ? `فقط ${stock.toLocaleString('fa-IR')} عدد موجود است. تعداد را کم کنید.`
                  : undefined
              }
            />
          </div>
        )}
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
