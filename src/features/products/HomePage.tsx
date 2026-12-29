import { ArrowLeft, BadgePercent, Clock3, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import type { Category, Product } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useCategories, useProducts } from './api/useProducts'
import { HomeCategories } from './components/HomeCategories'
import { ProductCard } from './components/ProductCard'
import { ShopBanner } from './components/ShopBanner'
import styles from './HomePage.module.css'

export function HomePage() {
  const categories = useCategories()
  const [params] = useSearchParams()
  const selected = categories.data?.find((item) => item.id === params.get('category'))

  return (
    <div className={styles.page}>
      <ShopBanner />
      {categories.isPending ? (
        <Spinner />
      ) : categories.isError ? (
        <ErrorState title="دسته‌ها بارگذاری نشدند" onRetry={() => categories.refetch()} />
      ) : (
        <>
          {categories.data.length > 0 && (
            <HomeCategories categories={categories.data} selected={selected?.id} />
          )}
          {selected ? <Collection key={selected.id} category={selected} /> : <Storefront />}
        </>
      )}
    </div>
  )
}

function Storefront() {
  const { hash } = useLocation()
  const suggested = useProducts({ is_suggested: true, page_size: 4 })
  const newest = useProducts({ ordering: '-created_at', page_size: 4 })
  const discounted = useProducts({ has_discount: true, page_size: 4 })

  const sections = [
    { id: 'suggested', title: 'پیشنهاد بلوما', Icon: Sparkles, query: suggested },
    { id: 'new', title: 'کالاهای تازه', Icon: Clock3, query: newest },
    { id: 'discounted', title: 'تخفیف‌دارها', Icon: BadgePercent, query: discounted },
  ]
  const failed = sections.filter(({ query }) => query.isError)
  const ready = !failed.length && !sections.some(({ query }) => query.isPending)

  // An anchor can be requested before its section has loaded.
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView?.()
  }, [ready, hash])

  if (failed.length > 0) {
    return <ErrorState onRetry={() => failed.forEach(({ query }) => query.refetch())} />
  }
  if (!ready) return <Spinner />
  if (newest.data?.count === 0) {
    return <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
  }

  return sections.map(({ id, title, query, Icon }) => (
    <section key={id} id={id} aria-labelledby={id + '-title'} className={styles.section}>
      <div className={styles.heading}>
        <h2 id={id + '-title'}>
          <Icon size={20} aria-hidden="true" />
          {title}
        </h2>
        {id === 'suggested' && (
          <Link to="/products">
            همهٔ کالاها <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {query.data?.count ? (
        <Grid products={query.data.results} />
      ) : (
        <p>فعلاً کالایی در این بخش نیست.</p>
      )}
    </section>
  ))
}

function Collection({ category }: { category: Category }) {
  const [limit, setLimit] = useState(8)
  const products = useProducts({
    category_id: category.id,
    ordering: '-created_at',
    page_size: limit,
  })
  return (
    <section aria-labelledby="collection" className={styles.section}>
      <div className={styles.heading}>
        <h2 id="collection">{category.name}</h2>
        <Link to="/" preventScrollReset>
          <X size={16} aria-hidden="true" />
          بازگشت به ویترین
        </Link>
      </div>
      {products.isPending ? (
        <Spinner />
      ) : products.isError ? (
        <ErrorState onRetry={() => products.refetch()} />
      ) : products.data.count === 0 ? (
        <p>هنوز کالایی در این دسته نیست.</p>
      ) : (
        <>
          <Grid products={products.data.results} />
          {products.data.count > limit && (
            <Button variant="secondary" onClick={() => setLimit(limit + 8)}>
              کالاهای بیشتر
            </Button>
          )}
        </>
      )}
    </section>
  )
}

function Grid({ products }: { products: Product[] }) {
  return (
    <ul className={styles.products}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
