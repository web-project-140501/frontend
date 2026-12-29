import { ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { ProductVariant } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { QuantityInput } from '@/shared/ui/QuantityInput'
import { useProductCart } from '../api/useProductCart'
import styles from './AddToCart.module.css'

export function AddToCart({ variant }: { variant: ProductVariant }) {
  const { cart, inCart, add } = useProductCart(variant.id)
  const [quantity, setQuantity] = useState(1)
  const [valid, setValid] = useState(true)
  const remaining = variant.stock - inCart
  const canAdd = valid && remaining > 0 && cart.isSuccess && !add.isPending
  const amount = Math.min(quantity, remaining)

  if (cart.isError)
    return (
      <div className={styles.actions} role="alert">
        سبد خرید بارگذاری نشد.
        <Button variant="secondary" onClick={() => cart.refetch()}>
          تلاش دوباره
        </Button>
      </div>
    )

  return (
    <div className={styles.actions}>
      {remaining > 0 && cart.isSuccess && (
        <QuantityInput
          className={styles.quantity}
          value={amount}
          max={remaining}
          disabled={add.isPending}
          onChange={setQuantity}
          onValidityChange={setValid}
          error={
            valid
              ? undefined
              : remaining === 1
                ? 'فقط ۱ عدد می‌توانید اضافه کنید.'
                : `یک عدد صحیح از ۱ تا ${remaining.toLocaleString('fa-IR')} وارد کنید.`
          }
        />
      )}
      <Button
        className={styles.buy}
        disabled={!canAdd}
        onClick={() => add.mutate(amount, { onSuccess: () => setQuantity(1) })}
      >
        <ShoppingCart size={18} aria-hidden="true" />
        {add.isPending
          ? 'در حال افزودن…'
          : inCart > 0 && remaining <= 0
            ? 'حداکثر موجودی در سبد'
            : 'افزودن به سبد خرید'}
      </Button>
      {add.isError && <p role="alert">کالا به سبد اضافه نشد. دوباره تلاش کنید.</p>}
      {inCart > 0 && (
        <div className={styles.summary}>
          {inCart.toLocaleString('fa-IR')} عدد در سبد شما
          <Link to="/cart">مشاهدهٔ سبد</Link>
        </div>
      )}
    </div>
  )
}
