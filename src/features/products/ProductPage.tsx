import { Package, Store, Tag } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import type { Product } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useProduct } from './api/useProducts'
import { AddToCart } from './components/AddToCart'
import { Price } from './components/Price'
import { ProductGallery } from './components/ProductGallery'
import { VariantSelector } from './components/VariantSelector'
import { getMainVariant } from './utils/mainVariant'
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
  const [selectedId, setSelectedId] = useState<string>()
  const { variants } = product
  const variant = variants.find(({ id }) => id === selectedId) ?? getMainVariant(product)

  return (
    <Card as="article" className={styles.page}>
      <ProductGallery title={product.title} images={product.images} />

      <div className={styles.details}>
        <div>
          <h1>{product.title}</h1>
          {variant && (
            <VariantSelector
              colors={product.colors ?? []}
              variants={variants}
              value={variant.id}
              onChange={setSelectedId}
            />
          )}
        </div>

        <div className={styles.offer}>
          <p className={styles.row}>
            <Store size={18} aria-hidden="true" />
            فروشنده
            <strong>{product.seller_name}</strong>
          </p>
          <div className={styles.purchase}>
            <div
              className={styles.status}
              role="status"
              aria-label="قیمت و موجودی"
              aria-atomic="true"
            >
              <p className={styles.row}>
                <Package size={18} aria-hidden="true" />
                <span className={styles.caption}>وضعیت کالا</span>
                {variant && <span className={styles.choice}>مدل {variant.name}</span>}
                {!variant || variant.stock <= 0 ? (
                  <Badge variant="danger">ناموجود</Badge>
                ) : variant.stock === 1 ? (
                  <Badge variant="warning">فقط ۱ عدد باقی مانده</Badge>
                ) : (
                  <Badge variant="success">{variant.stock.toLocaleString('fa-IR')} عدد موجود</Badge>
                )}
              </p>
              {variant && (
                <div className={styles.row}>
                  <Tag size={18} aria-hidden="true" />
                  <span className={styles.caption}>قیمت</span>
                  <Price amount={variant.price} originalAmount={variant.original_price} />
                </div>
              )}
            </div>
            {variant && <AddToCart key={variant.id} variant={variant} />}
          </div>
        </div>

        <section className={styles.description}>
          <h2>جزئیات کالا</h2>
          <p>{product.description}</p>
        </section>
      </div>
    </Card>
  )
}
