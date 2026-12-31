import { Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Product } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { WishlistButton } from '@/features/account/components/WishlistButton'
import { getDiscountPercent, getMainVariant } from '@/features/products/utils/mainVariant'
import { Price } from './Price'
import { ProductColors } from './ProductColors'
import styles from './ProductCard.module.css'

type ProductCardProps = {
  product: Product
  extraAction?: ReactNode
}

export function ProductCard({ product, extraAction }: ProductCardProps) {
  const variant = getMainVariant(product)
  const isAvailable = variant && variant.stock > 0
  const hasDiscount = variant && getDiscountPercent(variant) > 0
  const rating = product.rating?.toLocaleString('fa-IR', { maximumFractionDigits: 1 })

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <img
          src={product.images[0] || '/product-placeholder.svg'}
          alt=""
          width={400}
          height={400}
          className={styles.image}
        />
        <div className={styles.badges}>
          {hasDiscount && <Badge variant="accent">فروش ویژه</Badge>}
          {!isAvailable && <Badge>ناموجود</Badge>}
        </div>
        <div className={styles.colors}>
          <ProductColors colors={product.colors ?? []} />
        </div>
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link to={`/products/${product.id}`} className={styles.link}>
            {product.title}
          </Link>
        </h3>
        <div className={styles.details}>
          <p className={styles.seller}>{product.seller_name}</p>
          {rating && (
            <span
              role="img"
              aria-label={`امتیاز ${rating} از ۵، از ${product.review_count.toLocaleString('fa-IR')} نظر`}
              className={styles.rating}
            >
              {rating}
              <Star size={16} aria-hidden="true" className={styles.star} />
            </span>
          )}
        </div>
        <div className={extraAction ? styles.footer : undefined}>
          {variant && <Price amount={variant.price} originalAmount={variant.original_price} />}
          <div className={extraAction ? styles.actions : styles.overlay}>
            <WishlistButton
              productId={product.id}
              productTitle={product.title}
              className={styles.wishlist}
            />
            {extraAction}
          </div>
        </div>
      </div>
    </article>
  )
}
