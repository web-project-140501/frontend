import { Store } from 'lucide-react'
import { useRef, useState } from 'react'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useToast } from '@/shared/ui/useToast'
import { useCart } from './api/useCart'
import { CartItemRow } from './components/CartItemRow'
import { CartSummary } from './components/CartSummary'
import { groupBySeller } from './utils/groupBySeller'
import styles from './CartPage.module.css'

export function CartPage() {
  const { items, count, isPending, isError, refetch } = useCart()
  const [invalid, setInvalid] = useState<string[]>([])
  function setValidity(id: string, valid: boolean) {
    setInvalid((previous) => {
      const others = previous.filter((item) => item !== id)
      return valid ? others : [...others, id]
    })
  }
  const { toast } = useToast()
  const heading = useRef<HTMLHeadingElement>(null)

  if (isPending) return <Spinner />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (items.length === 0) {
    return (
      <EmptyState
        title="سبد خرید"
        description="سبد شما خالی است. کالاها را ببینید و چیزی انتخاب کنید."
      >
        <ButtonLink to="/products">دیدن کالاها</ButtonLink>
      </EmptyState>
    )
  }

  function handleRemoved(title: string) {
    toast({ variant: 'success', description: `«${title}» از سبد حذف شد.` })
    // The button that had the focus is gone.
    heading.current?.focus()
  }

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <Card className={styles.sellers}>
          <h1 ref={heading} tabIndex={-1}>
            سبد خرید <span className={styles.count}>{count.toLocaleString('fa-IR')} کالا</span>
          </h1>
          {groupBySeller(items).map((group) => (
            <section key={group.seller_id} aria-labelledby={`seller-${group.seller_id}`}>
              <h2 id={`seller-${group.seller_id}`} className={styles.seller}>
                <Store size={18} aria-hidden="true" />
                {group.seller_name}
              </h2>
              <ul>
                {group.items.map((item) => (
                  <CartItemRow
                    key={item.variant_id}
                    item={item}
                    onValidityChange={(valid) => setValidity(item.variant_id, valid)}
                    onRemoved={() => {
                      setValidity(item.variant_id, true)
                      handleRemoved(item.title)
                    }}
                  />
                ))}
              </ul>
            </section>
          ))}
        </Card>
        <CartSummary hasInvalidQuantity={items.some((item) => invalid.includes(item.variant_id))} />
      </div>
    </div>
  )
}
