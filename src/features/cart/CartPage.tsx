import { Store } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CartLine } from '@/shared/types/models'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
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
  const { items, count, isPending, isError, refetch, setQuantity, removeFromCart } = useCart()
  const { toast } = useToast()
  const [removing, setRemoving] = useState<CartLine | null>(null)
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

  const showError = (error: Error) => toast({ variant: 'danger', description: error.message })

  function remove({ variant_id, title }: CartLine) {
    setRemoving(null)
    removeFromCart(variant_id, {
      onError: showError,
      onSuccess: () => {
        toast({ variant: 'success', description: `«${title}» از سبد حذف شد.` })
        // The button that had the focus is gone.
        heading.current?.focus()
      },
    })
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
                    onQuantityChange={(quantity) =>
                      setQuantity({ variantId: item.variant_id, quantity }, { onError: showError })
                    }
                    onRemove={() => setRemoving(item)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </Card>
        <CartSummary />
      </div>

      {removing && (
        <ConfirmDialog
          title="حذف از سبد"
          description={`«${removing.title}، ${removing.variant_name}» از سبد خرید حذف شود؟`}
          confirmLabel="حذف"
          onConfirm={() => remove(removing)}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  )
}
