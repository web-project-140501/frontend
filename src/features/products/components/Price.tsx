import { Badge } from '@/shared/ui/Badge'
import { Toman } from '@/shared/ui/Toman'
import { getDiscountPercent } from '@/features/products/utils/mainVariant'
import styles from './Price.module.css'

type PriceProps = {
  amount: number
  originalAmount: number | null
}

export function Price({ amount, originalAmount }: PriceProps) {
  const discount = getDiscountPercent({ price: amount, original_price: originalAmount })

  return (
    <p className={styles.price}>
      {originalAmount !== null && (
        <>
          <span className="visually-hidden">قیمت پیش از تخفیف: </span>
          <span className={styles.discount}>
            <del className={styles.original}>{originalAmount.toLocaleString('fa-IR')}</del>
            {discount > 0 && (
              <Badge variant="accent">
                {discount.toLocaleString('fa-IR')}٪<span className="visually-hidden"> تخفیف</span>
              </Badge>
            )}
          </span>
          <span className="visually-hidden">قیمت با تخفیف: </span>
        </>
      )}
      <strong className={styles.current}>
        <Toman amount={amount} />
      </strong>
    </p>
  )
}
