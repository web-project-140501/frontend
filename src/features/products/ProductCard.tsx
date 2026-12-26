import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import type { Product, ProductVariant } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Price } from './Price'
import styles from './ProductCard.module.css'

type ProductCardProps = {
  product: Product
  getQuantity: (variantId: string) => number
  onAddToCart: (variantId: string) => void
}

function getDiscountPercent({ price, original_price }: ProductVariant) {
  if (original_price === null || original_price <= price) return 0
  return Math.round((1 - price / original_price) * 100)
}

export function ProductCard({ product, getQuantity, onAddToCart }: ProductCardProps) {
  // The card shows the cheapest variant, and prefers one that is in stock.
  const available = product.variants.filter((variant) => variant.stock > 0)
  const isAvailable = available.length > 0
  const [variant] = (isAvailable ? available : product.variants).toSorted(
    (a, b) => a.price - b.price,
  )
  const hasReachedStock = isAvailable && getQuantity(variant.id) >= variant.stock
  let actionLabel = 'افزودن به سبد'
  if (!isAvailable) actionLabel = 'ناموجود'
  else if (hasReachedStock) actionLabel = 'حداکثر موجودی'
  const discount = getDiscountPercent(variant)

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <img
          src={product.images[0]}
          alt=""
          width={400}
          height={400}
          className={styles.image}
        />
        <div className={styles.badges}>
          {discount > 0 && (
            <Badge variant="accent">{discount.toLocaleString('fa-IR')}٪ تخفیف</Badge>
          )}
          {!isAvailable && <Badge>ناموجود</Badge>}
        </div>
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link to={`/products/${product.id}`} className={styles.link}>
            {product.title}
          </Link>
        </h3>
        <p className={styles.seller}>{product.seller_name}</p>
        <Price amount={variant.price} originalAmount={variant.original_price} />
        {isAvailable && product.variants.length > 1 ? (
          <ButtonLink
            to={`/products/${product.id}`}
            variant="secondary"
            aria-label={`انتخاب مدل: ${product.title}`}
            className={styles.action}
          >
            انتخاب مدل
          </ButtonLink>
        ) : (
          <Button
            disabled={!isAvailable || hasReachedStock}
            onClick={() => onAddToCart(variant.id)}
            aria-label={`${actionLabel}: ${product.title}`}
            className={styles.action}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            {actionLabel}
          </Button>
        )}
      </div>
    </article>
  )
}
