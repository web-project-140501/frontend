import { Toman } from '@/shared/ui/Toman'
import { shippingMethods, type CartTotals, type ShippingMethod } from '../utils/totals'
import styles from './TotalsList.module.css'

type TotalsListProps = {
  totals: CartTotals
  shippingMethod: ShippingMethod
}

// The rows of the summary, on the cart page and in the checkout.
export function TotalsList({ totals, shippingMethod }: TotalsListProps) {
  return (
    <dl className={styles.rows}>
      <div>
        <dt>قیمت کالاها</dt>
        <dd>
          <Toman amount={totals.original_total} />
        </dd>
      </div>
      {totals.sale_total > 0 && (
        <div className={styles.discount}>
          <dt>تخفیف کالاها</dt>
          <dd>
            <Toman amount={totals.sale_total} />
          </dd>
        </div>
      )}
      {totals.discount_total > 0 && (
        <div className={styles.discount}>
          <dt>کد تخفیف</dt>
          <dd>
            <Toman amount={totals.discount_total} />
          </dd>
        </div>
      )}
      <div>
        <dt>
          هزینهٔ ارسال
          <span className={styles.note}>
            {shippingMethods[shippingMethod].label}، {totals.package_count.toLocaleString('fa-IR')}{' '}
            بسته
          </span>
        </dt>
        <dd>
          {totals.package_count > 0 && totals.shipping_total === 0 ? (
            'رایگان'
          ) : (
            <Toman amount={totals.shipping_total} />
          )}
        </dd>
      </div>
      <div className={styles.total}>
        <dt>جمع کل</dt>
        <dd>
          <Toman amount={totals.total} />
        </dd>
      </div>
    </dl>
  )
}
