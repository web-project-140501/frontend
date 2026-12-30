import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { Spinner } from '@/shared/ui/Spinner'
import { Toman } from '@/shared/ui/Toman'
import { useCartTotals } from '../api/useCartTotals'
import styles from './CartSummary.module.css'

export function CartSummary() {
  const { data: totals, isError, refetch } = useCartTotals()

  return (
    <Card as="section" aria-labelledby="cart-summary" className={styles.summary}>
      <h2 id="cart-summary">خلاصهٔ سبد</h2>
      {isError ? (
        <div role="alert" className={styles.error}>
          <p>جمع سبد حساب نشد.</p>
          <Button variant="secondary" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : !totals ? (
        <Spinner />
      ) : (
        <>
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
                  پست معمولی، {totals.package_count.toLocaleString('fa-IR')} بسته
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

          {totals.can_checkout ? (
            <ButtonLink to="/checkout" className={styles.checkout}>
              ادامهٔ خرید
            </ButtonLink>
          ) : (
            <>
              <Button disabled aria-describedby="cart-problem" className={styles.checkout}>
                ادامهٔ خرید
              </Button>
              <p id="cart-problem" className={styles.problem}>
                موجودی بعضی کالاها کافی نیست. تعدادشان را کم کنید یا حذفشان کنید.
              </p>
            </>
          )}
        </>
      )}
    </Card>
  )
}
