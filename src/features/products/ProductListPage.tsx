import { ArrowDownWideNarrow, SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { Toman } from '@/shared/ui/Toman'
import { useCategories, useProducts } from './api/useProducts'
import { CatalogFilters } from './components/CatalogFilters'
import { ComparisonBar } from './components/ComparisonBar'
import { ProductCard } from './components/ProductCard'
import { useSelection } from './hooks/useSelection'
import { pageSize, readCatalog, updateCatalog } from './utils/catalogParams'
import styles from './ProductListPage.module.css'

const orders = [
  { value: '', label: 'پیش‌فرض' },
  { value: '-created_at', label: 'جدیدترین' },
  { value: 'price', label: 'ارزان‌ترین' },
  { value: '-price', label: 'گران‌ترین' },
]

export function ProductListPage() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const [resetVersion, setResetVersion] = useState(0)
  const filters = readCatalog(params)
  const { page = 1, q, category_id, min_price, max_price } = filters
  const categories = useCategories()
  const selection = useSelection()
  const { data, isPending, isError, refetch, isPlaceholderData } = useProducts(filters, {
    keepResults: true,
  })
  const pages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))
  const category = categories.data?.find((item) => item.id === category_id)
  const active = [
    { key: 'q', label: q && <bdi>{q}</bdi> },
    { key: 'category', label: category_id && (category?.name ?? 'دستهٔ انتخابی') },
    {
      key: 'min',
      label: min_price !== undefined && (
        <span>
          از <Toman amount={min_price} />
        </span>
      ),
    },
    {
      key: 'max',
      label: max_price !== undefined && (
        <span>
          تا <Toman amount={max_price} />
        </span>
      ),
    },
  ].filter((item) => item.label)
  function clear() {
    // Also discard invalid drafts and cancel edits waiting for their debounce.
    setResetVersion((version) => version + 1)
    apply({ q: '', category: '', min: '', max: '' })
  }

  if (data && !isPlaceholderData && page > pages)
    return <Navigate replace to={{ search: updateCatalog(params, { page: pages }).toString() }} />

  function apply(changes: Record<string, string | number | undefined>, live = false) {
    setParams(updateCatalog(params, changes), {
      replace: live,
      preventScrollReset: !('page' in changes) && !open,
    })
    setOpen(false)
  }

  const count = data && !isPlaceholderData && data.count.toLocaleString('fa-IR') + ' کالا'
  const form = categories.isError ? (
    <ErrorState title="دسته‌ها بارگذاری نشدند" onRetry={() => categories.refetch()} />
  ) : categories.data ? (
    <CatalogFilters
      key={resetVersion}
      onClose={open ? () => setOpen(false) : undefined}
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
          <span role="status">{count}</span>
        </div>
        <Button
          variant="secondary"
          className={styles.showFilters}
          disabled={!categories.data && !categories.isError}
          onClick={() => (categories.isError ? categories.refetch() : setOpen(true))}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          فیلترها
        </Button>
        <div className={styles.mobileOrder}>
          <Select
            label="مرتب‌سازی"
            value={filters.ordering ?? ''}
            onChange={(e) => apply({ order: e.target.value })}
          >
            {orders.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className={styles.order} role="group" aria-label="ترتیب نمایش کالاها">
          <span>
            <ArrowDownWideNarrow size={18} aria-hidden="true" />
            مرتب‌سازی
          </span>
          {orders.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={(filters.ordering ?? '') === value}
              onClick={() => apply({ order: value })}
            >
              {label}
            </button>
          ))}
          <span role="status">{count}</span>
        </div>
      </div>
      <aside className={styles.sidebar} aria-label="فیلترهای کالا">
        <h2>
          <SlidersHorizontal size={18} aria-hidden="true" />
          فیلترها
        </h2>
        {!open && form}
      </aside>
      {open && form}
      <div className={styles.results} aria-busy={isPlaceholderData || isPending}>
        {active.length > 0 && (
          <div className={styles.chips} role="group" aria-label="فیلترهای فعال">
            {active.map(({ key, label }) => (
              <button key={key} type="button" onClick={() => apply({ [key]: '' })}>
                <span className="visually-hidden">حذف فیلتر</span> {label}
                <X size={16} aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={clear}>
              پاک کردن همه
            </button>
          </div>
        )}
        {isPending && <Spinner />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {data?.count === 0 &&
          (active.length ? (
            <EmptyState
              title="کالایی پیدا نشد"
              description="نام کالا یا محدودهٔ قیمت را تغییر دهید."
            >
              <Button onClick={clear}>نمایش همهٔ کالاها</Button>
            </EmptyState>
          ) : (
            <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
          ))}
        {!!data?.results.length && (
          <>
            <ul className={styles.products}>
              {data.results.map((product) => (
                <li key={product.id} className={styles.item}>
                  <ProductCard product={product} />
                  <Checkbox
                    className={styles.compare}
                    label="مقایسه"
                    aria-label={`مقایسهٔ ${product.title}`}
                    checked={selection.ids.includes(product.id)}
                    disabled={selection.full && !selection.ids.includes(product.id)}
                    onChange={(event) => {
                      // Keep this row reachable when the comparison strip appears.
                      if (event.currentTarget.checked)
                        event.currentTarget.scrollIntoView?.({ block: 'nearest' })
                      selection.toggle(product.id)
                    }}
                  />
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={pages} onPageChange={(page) => apply({ page })} />
          </>
        )}
        <ComparisonBar selection={selection} />
      </div>
    </div>
  )
}
