import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/features/cart/api/useCart'
import type { CartLine } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { QuantityInput } from '@/shared/ui/QuantityInput'
import { useToast } from '@/shared/ui/useToast'
import styles from './CartItemQuantity.module.css'

type CartItemQuantityProps = {
  item: CartLine
  onRemoved?: () => void
}

// Changes the quantity of one item or removes it, on the cart page and in the preview.
export function CartItemQuantity({ item, onRemoved }: CartItemQuantityProps) {
  const { setQuantity, removeFromCart } = useCart()
  const { toast } = useToast()
  const [isRemoving, setIsRemoving] = useState(false)
  const { variant_id, title, variant_name, quantity, stock } = item
  const name = `${title}، ${variant_name}`

  const showError = (error: Error) => toast({ variant: 'danger', description: error.message })

  return (
    <div className={styles.wrapper}>
      {stock <= 0 ? (
        <>
          <Badge variant="danger">ناموجود</Badge>
          <button
            type="button"
            aria-label={`حذف ${name}`}
            onClick={() => setIsRemoving(true)}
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
            value={quantity}
            max={stock}
            onChange={(next) =>
              setQuantity({ variantId: variant_id, quantity: next }, { onError: showError })
            }
            onRemove={() => setIsRemoving(true)}
            removeLabel={`حذف ${name}`}
            // The stock can drop after the item was added.
            error={
              quantity > stock
                ? `فقط ${stock.toLocaleString('fa-IR')} عدد موجود است. تعداد را کم کنید.`
                : undefined
            }
          />
        </div>
      )}

      {isRemoving && (
        <ConfirmDialog
          title="حذف از سبد"
          description={`«${name}» از سبد خرید حذف شود؟`}
          confirmLabel="حذف"
          onConfirm={() => {
            setIsRemoving(false)
            removeFromCart(variant_id).then(onRemoved, showError)
          }}
          onCancel={() => setIsRemoving(false)}
        />
      )}
    </div>
  )
}
