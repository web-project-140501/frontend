import { useCart } from '@/features/cart/api/useCart'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useProducts } from './api/useProducts'
import { ProductCard } from './components/ProductCard'
import styles from './ProductListPage.module.css'

// Task A8 adds search, filters, sorting and pages. Until then it shows every product.
const allProducts = { page_size: 1000 }

export function ProductListPage() {
  const { data, isPending, isError, refetch } = useProducts(allProducts)
  const { getQuantity, addToCart } = useCart()

  return (
    <div className={styles.page}>
      <h1>کالاها</h1>
      {isPending && <Spinner />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.count === 0 && (
        <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
      )}
      <ul className={styles.products}>
        {data?.results.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} getQuantity={getQuantity} onAddToCart={addToCart} />
          </li>
        ))}
      </ul>
    </div>
  )
}
