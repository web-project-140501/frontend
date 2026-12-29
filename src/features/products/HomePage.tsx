import { ArrowLeft, BadgePercent, Clock3, Sparkles, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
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
  const categoryId = params.get('category')
  const selected = categories.data?.find((item) => item.id === categoryId)

  return (
    <div className={styles.page}>
      <ShopBanner />
      {categories.isError ? (
        <ErrorState title="دسته‌ها بارگذاری نشدند" onRetry={() => categories.refetch()} />
      ) : categories.isPending ? (
        <Spinner />
      ) : (
        categories.data.length > 0 && (
          <HomeCategories categories={categories.data} selected={selected?.id} />
        )
      )}
      {selected ? (
        <Collection key={selected.id} category={selected} />
      ) : (
        (!categoryId || categories.isSuccess) && <Storefront />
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
  const ready = !sections.some(({ query }) => query.isPending)
  const waitingForSection = useRef(false)

  // Only handle an anchor that was absent during navigation. The router
  // restores the previous scroll position when returning from a product.
  useEffect(() => {
    if (!ready || !hash) {
      waitingForSection.current = Boolean(hash)
      return
    }
    if (!waitingForSection.current) return
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView?.()
      waitingForSection.current = false
    })
    return () => cancelAnimationFrame(frame)
  }, [ready, hash])

  if (sections.every(({ query }) => query.isPending)) return <Spinner />
  if (sections.every(({ query }) => query.data?.count === 0)) {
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
      {query.isError ? (
        <ErrorState title={`${title} بارگذاری نشد`} onRetry={() => query.refetch()} />
      ) : query.isPending ? (
        <Spinner />
      ) : query.data.count ? (
        <Grid products={query.data.results} />
      ) : (
        <p>فعلاً کالایی در این بخش نیست.</p>
      )}
    </section>
  ))
}

function Collection({ category }: { category: Category }) {
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('page'))
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1
  const limit = page * 8
  const products = useProducts(
    {
      category_id: category.id,
      ordering: '-created_at',
      page_size: limit,
    },
    { keepResults: true },
  )
  function showMore() {
    setParams(
      { category: category.id, page: String(page + 1) },
      {
        replace: true,
        preventScrollReset: true,
      },
    )
  }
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
          {(products.isPlaceholderData || products.data.count > limit) && (
            <Button variant="secondary" disabled={products.isPlaceholderData} onClick={showMore}>
              {products.isPlaceholderData ? 'در حال بارگذاری…' : 'کالاهای بیشتر'}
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
