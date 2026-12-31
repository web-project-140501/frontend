import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { Spinner } from '@/shared/ui/Spinner'
import { useCartTotals } from '../api/useCartTotals'
import { TotalsList } from './TotalsList'
import styles from './CartSummary.module.css'

export function CartSummary({ hasInvalidQuantity }: { hasInvalidQuantity: boolean }) {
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
          <TotalsList totals={totals} shippingMethod="regular" />

          {totals.can_checkout && !hasInvalidQuantity ? (
            <ButtonLink to="/checkout" className={styles.checkout}>
              ادامهٔ خرید
            </ButtonLink>
          ) : (
            <>
              <Button disabled aria-describedby="cart-problem" className={styles.checkout}>
                ادامهٔ خرید
              </Button>
              <p id="cart-problem" className={styles.problem}>
                {hasInvalidQuantity
                  ? 'تعداد کالاهای مشخص‌شده را اصلاح کنید.'
                  : 'موجودی بعضی کالاها کافی نیست. تعدادشان را کم کنید یا حذفشان کنید.'}
              </p>
            </>
          )}
        </>
      )}
    </Card>
  )
}
