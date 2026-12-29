import { Store } from 'lucide-react'
import { useParams } from 'react-router'
import type { Product } from '@/shared/types/models'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useProduct } from './api/useProducts'
import { ProductGallery } from './components/ProductGallery'
import styles from './ProductPage.module.css'

export function ProductPage() {
  const { productId = '' } = useParams()
  const { data: product, isPending, isError, refetch } = useProduct(productId)

  if (isPending) return <Spinner />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (!product) {
    return (
      <EmptyState
        title="کالا پیدا نشد"
        description="ممکن است کالا حذف شده باشد یا نشانی اشتباه باشد."
      >
        <ButtonLink to="/products" className={styles.backLink}>
          بازگشت به فهرست کالاها
        </ButtonLink>
      </EmptyState>
    )
  }

  return <ProductDetails key={product.id} product={product} />
}

function ProductDetails({ product }: { product: Product }) {
  return (
    <Card as="article" className={styles.page}>
      <ProductGallery title={product.title} images={product.images} />

      <div className={styles.details}>
        <h1>{product.title}</h1>

        <p className={styles.row}>
          <Store size={18} aria-hidden="true" />
          فروشنده
          <strong>{product.seller_name}</strong>
        </p>

        <section className={styles.description}>
          <h2>جزئیات کالا</h2>
          <p>{product.description}</p>
        </section>
      </div>
    </Card>
  )
}
