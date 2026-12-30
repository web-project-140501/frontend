import { CreditCard, MapPin, ShoppingCart } from 'lucide-react'
import type { Ref } from 'react'
import { Link } from 'react-router'
import styles from './CheckoutProgress.module.css'

const steps = [
  { id: 'cart', label: 'سبد خرید', to: '/cart', Icon: ShoppingCart },
  { id: 'shipping', label: 'نشانی و ارسال', to: '/checkout', Icon: MapPin },
  { id: 'payment', label: 'پرداخت', to: '/checkout?step=payment', Icon: CreditCard },
]

type CheckoutProgressProps = {
  current: 'shipping' | 'payment'
  headingRef: Ref<HTMLHeadingElement>
}

// The steps in one line. The name of the current step is the title of the page, and the finished
// steps are links.
export function CheckoutProgress({ current, headingRef }: CheckoutProgressProps) {
  const currentIndex = steps.findIndex(({ id }) => id === current)

  return (
    <ol aria-label="مرحله‌های خرید" className={styles.steps}>
      {steps.map(({ id, label, to, Icon }, index) => {
        const content = (
          <>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </>
        )
        return (
          <li
            key={id}
            aria-current={index === currentIndex ? 'step' : undefined}
            className={index <= currentIndex ? styles.reached : undefined}
          >
            {index < currentIndex ? (
              <Link to={to} className={styles.step}>
                {content}
              </Link>
            ) : index === currentIndex ? (
              <h1 ref={headingRef} tabIndex={-1} className={styles.step}>
                {content}
              </h1>
            ) : (
              <button type="button" disabled className={styles.step}>
                {content}
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
