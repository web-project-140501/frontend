import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { TotalsList } from '@/features/cart/components/TotalsList'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import type { CheckoutChoices } from './api/checkoutApi'
import { useCheckout } from './api/useCheckout'
import { usePayment } from './api/usePayment'
import { CheckoutProgress } from './components/CheckoutProgress'
import { DiscountCodeForm } from './components/DiscountCodeForm'
import { PaymentStep } from './components/PaymentStep'
import { ShippingStep } from './components/ShippingStep'
import { getErrorMessage } from './utils/getErrorMessage'
import styles from './CheckoutPage.module.css'

// The steps only collect choices. The order is made with the last button.
export function CheckoutPage() {
  const [choices, setChoices] = useState<CheckoutChoices>({
    address_id: null,
    shipping_method: 'regular',
    discount_code: null,
  })
  const { checkout, isError, refetch, isUpdating } = useCheckout(choices)
  const pay = usePayment()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [succeeds, setSucceeds] = useState(true)
  const [isPickingAddress, setIsPickingAddress] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  // In the address of the page, so the back button of the browser goes to the step before.
  const step = params.get('step') === 'payment' ? 'payment' : 'shipping'
  const lastStep = useRef(step)
  useEffect(() => {
    if (lastStep.current !== step) heading.current?.focus()
    lastStep.current = step
  }, [step])

  if (pay.data?.payment_status === 'paid') {
    return <Navigate to={`/checkout/complete/${pay.data.id}`} replace />
  }
  // After a refresh the choices are gone, so the checkout starts again.
  if (step === 'payment' && !choices.address_id) return <Navigate to="/checkout" replace />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (!checkout) return <Spinner />

  const { address, discount_problem, totals } = checkout
  // The cart is already empty for a moment before the next page opens.
  if (!totals.can_checkout && !pay.isPending) {
    return (
      <EmptyState title="ثبت سفارش" description="سبد شما خالی است یا موجودی بعضی کالاها کافی نیست.">
        <ButtonLink to="/cart">دیدن سبد</ButtonLink>
      </EmptyState>
    )
  }

  // The page already says when the code gives no discount.
  const payChoices = discount_problem ? { ...choices, discount_code: null } : choices
  // After a change the failed order is old, so the next payment makes a new one.
  const isSameOrder = pay.variables?.revision === checkout.revision
  const failedOrder = isSameOrder ? pay.data : undefined
  const payError = isSameOrder ? pay.error : null

  function handleChange(changes: Partial<CheckoutChoices>) {
    setChoices((current) => ({ ...current, ...changes }))
  }

  function handleContinue() {
    // Without an address, ask for one first.
    if (!address) return setIsPickingAddress(true)
    handleChange({ address_id: address.id })
    navigate('/checkout?step=payment')
  }

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <Card className={styles.progress}>
          <CheckoutProgress current={step} headingRef={heading} />
        </Card>
        <Card>
          {/* Nothing can change while the order is being sent. */}
          <fieldset disabled={pay.isPending} className={styles.step}>
            {step === 'shipping' ? (
              <ShippingStep
                checkout={checkout}
                choices={choices}
                onChange={handleChange}
                isPickingAddress={isPickingAddress}
                onPickingAddressChange={setIsPickingAddress}
              />
            ) : (
              <>
                <PaymentStep succeeds={succeeds} onSucceedsChange={setSucceeds} />
                <DiscountCodeForm
                  code={choices.discount_code}
                  problem={discount_problem}
                  onChange={(discount_code) => handleChange({ discount_code })}
                />
              </>
            )}
          </fieldset>
        </Card>
      </div>

      <Card as="section" aria-labelledby="checkout-summary" className={styles.summary}>
        <h2 id="checkout-summary">خلاصهٔ سفارش</h2>
        <TotalsList totals={totals} shippingMethod={choices.shipping_method} />
        {step === 'payment' ? (
          <>
            {payError && <Alert variant="danger">{getErrorMessage(payError)}</Alert>}
            {failedOrder && (
              <Alert variant="danger" title="پرداخت انجام نشد">
                سفارش {Number(failedOrder.number).toLocaleString('fa-IR', { useGrouping: false })}{' '}
                منتظر پرداخت است. دوباره تلاش کنید.
              </Alert>
            )}
            <Button
              disabled={pay.isPending || isUpdating}
              onClick={() =>
                pay.mutate({
                  choices: payChoices,
                  revision: checkout.revision,
                  failedOrderId: failedOrder?.id,
                  succeeds,
                })
              }
              className={styles.next}
            >
              {pay.isPending ? 'در حال پرداخت…' : failedOrder ? 'پرداخت دوباره' : 'پرداخت'}
            </Button>
          </>
        ) : (
          <Button disabled={isUpdating} onClick={handleContinue} className={styles.next}>
            ادامه به پرداخت
          </Button>
        )}
      </Card>
    </div>
  )
}
