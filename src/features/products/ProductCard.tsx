import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { Price } from './Price'
import styles from './ProductCard.module.css'

export type ProductSummary = {
  id: string
  title: string
  seller: string
  image: string
  price: number
  originalPrice?: number
  stock: number
}

type ProductCardProps = {
  product: ProductSummary
  onAddToCart?: () => void
}

function getDiscountPercent({ price, originalPrice }: ProductSummary) {
  if (originalPrice === undefined || originalPrice <= price) return 0
  return Math.round((1 - price / originalPrice) * 100)
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isAvailable = product.stock > 0
  const discount = getDiscountPercent(product)

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <img
          src={product.image}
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
        <p className={styles.seller}>{product.seller}</p>
        <Price amount={product.price} originalAmount={product.originalPrice} />
        <Button
          disabled={!isAvailable}
          onClick={onAddToCart}
          aria-label={`افزودن به سبد: ${product.title}`}
          className={styles.action}
        >
          <ShoppingBag size={18} aria-hidden="true" />
          افزودن به سبد
        </Button>
      </div>
    </article>
  )
}
