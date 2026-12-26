import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import type { Product } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { getDiscountPercent, getMainVariant } from './mainVariant'
import { Price } from './Price'
import styles from './ProductCard.module.css'

type ProductCardProps = {
  product: Product
  getQuantity: (variantId: string) => number
  onAddToCart: (variantId: string) => void
}

export function ProductCard({ product, getQuantity, onAddToCart }: ProductCardProps) {
  const variant = getMainVariant(product)
  const isAvailable = variant.stock > 0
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
