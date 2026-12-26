import { Link } from 'react-router'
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

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isAvailable = product.stock > 0

  return (
    <article className={styles.card}>
      <img
        src={product.image}
        alt=""
        width={400}
        height={400}
        className={styles.image}
      />
      <div className={styles.content}>
        <h3>
          <Link to={`/products/${product.id}`}>{product.title}</Link>
        </h3>
        <p>فروشنده: {product.seller}</p>
        <Price amount={product.price} originalAmount={product.originalPrice} />
        <p>{isAvailable ? 'موجود' : 'ناموجود'}</p>
        <Button
          disabled={!isAvailable}
          onClick={onAddToCart}
          aria-label={`افزودن ${product.title} به سبد`}
        >
          افزودن به سبد
        </Button>
      </div>
    </article>
  )
}
