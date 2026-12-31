import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { Button } from '@/shared/ui/Button'
import { Dialog } from '@/shared/ui/Dialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { useCategories, useProducts } from './api/useProducts'
import { CatalogFilters } from './components/CatalogFilters'
import { ProductCard } from './components/ProductCard'
import { pageSize, readCatalog, updateCatalog } from './utils/catalogParams'
import styles from './ProductListPage.module.css'

export function ProductListPage() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const filters = readCatalog(params)
  const { page = 1, q, category_id, min_price, max_price } = filters
  const categories = useCategories()
  const { data, isPending, isError, refetch, isPlaceholderData } = useProducts(filters, {
    keepResults: true,
  })
  const pages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))
  const filtered = !!q || !!category_id || min_price !== undefined || max_price !== undefined

  if (data && !isPlaceholderData && page > pages)
    return <Navigate replace to={{ search: updateCatalog(params, { page: pages }).toString() }} />

  function apply(changes: Record<string, string | number | undefined>) {
    setParams(updateCatalog(params, changes))
    setOpen(false)
  }

  const form = categories.isError ? (
    <ErrorState title="دسته‌ها بارگذاری نشدند" onRetry={() => categories.refetch()} />
  ) : categories.data ? (
    <CatalogFilters
      key={JSON.stringify([q, category_id, min_price, max_price])}
      categories={categories.data}
      filters={filters}
      onApply={apply}
    />
  ) : (
    <Spinner />
  )

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <div className={styles.heading}>
          <h1>کالاها</h1>
          <span role="status">
            {data && !isPlaceholderData && data.count.toLocaleString('fa-IR') + ' کالا'}
          </span>
        </div>
        <Button variant="secondary" className={styles.showFilters} onClick={() => setOpen(true)}>
          <SlidersHorizontal size={18} aria-hidden="true" />
          فیلترها
        </Button>
        <Select
          label="مرتب‌سازی"
          value={filters.ordering ?? ''}
          onChange={(e) => apply({ order: e.target.value })}
        >
          <option value="">پیش‌فرض</option>
          <option value="-created_at">جدیدترین</option>
          <option value="price">ارزان‌ترین</option>
          <option value="-price">گران‌ترین</option>
        </Select>
      </div>
      <aside className={styles.sidebar} aria-label="فیلترهای کالا">
        <h2>
          <SlidersHorizontal size={18} aria-hidden="true" />
          فیلترها
        </h2>
        {!open && form}
      </aside>
      {open && (
        <Dialog title="فیلترها" size="sm" onClose={() => setOpen(false)}>
          {form}
        </Dialog>
      )}
      <div className={styles.results} aria-busy={isPlaceholderData || isPending}>
        {isPending && <Spinner />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {data?.count === 0 &&
          (filtered ? (
            <EmptyState
              title="کالایی پیدا نشد"
              description="نام کالا یا محدودهٔ قیمت را تغییر دهید."
            >
              <Button onClick={() => apply({ q: '', category: '', min: '', max: '' })}>
                نمایش همهٔ کالاها
              </Button>
            </EmptyState>
          ) : (
            <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
          ))}
        {!!data?.results.length && (
          <>
            <ul className={styles.products}>
              {data.results.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={pages} onPageChange={(page) => apply({ page })} />
          </>
        )}
      </div>
    </div>
  )
}
