import { useCart } from '@/features/cart/api/useCart'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import styles from './HomePage.module.css'
import { ProductCard } from './components/ProductCard'
import { useProducts } from './api/useProducts'

const productsPerSection = 4

export function HomePage() {
  const suggested = useProducts({ is_suggested: true, page_size: productsPerSection })
  const newest = useProducts({ ordering: '-created_at', page_size: productsPerSection })
  const discounted = useProducts({ has_discount: true, page_size: productsPerSection })
  const { getQuantity, addToCart } = useCart()

  const sections = [
    { id: 'suggested', title: 'پیشنهاد بلوما', query: suggested },
    { id: 'new', title: 'کالاهای تازه', query: newest },
    { id: 'discounted', title: 'تخفیف‌دارها', query: discounted },
  ]
  const failed = sections.filter(({ query }) => query.isError)

  if (failed.length > 0) {
    return <ErrorState onRetry={() => failed.forEach(({ query }) => query.refetch())} />
  }
  if (sections.some(({ query }) => query.isPending)) return <Spinner />
  if (newest.data?.count === 0) {
    return <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
  }

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">خانه</h1>

      {sections.map(({ id, title, query }) => (
        <section key={id} aria-labelledby={id} className={styles.section}>
          <h2 id={id}>{title}</h2>
          <ul className={styles.products}>
            {query.data?.results.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} getQuantity={getQuantity} onAddToCart={addToCart} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
