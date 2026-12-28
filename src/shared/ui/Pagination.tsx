import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './Pagination.module.css'

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
  className?: string
}

type PageItem = number | 'ellipsis'

function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set<number>([1, totalPages])
  for (let p = currentPage - 1; p <= currentPage + 1; p += 1) {
    if (p > 1 && p < totalPages) pages.add(p)
  }

  const sorted = Array.from(pages).sort((a, b) => a - b)
  const items: PageItem[] = []

  for (let index = 0; index < sorted.length; index += 1) {
    const value = sorted[index]
    const prev = sorted[index - 1]
    if (prev !== undefined) {
      if (value - prev === 2) items.push(prev + 1)
      else if (value - prev > 2) items.push('ellipsis')
    }
    items.push(value)
  }

  return items
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  label = 'صفحه‌بندی',
  className = '',
}: PaginationProps) {
  if (totalPages <= 1) return null

  const currentPage = Math.min(totalPages, Math.max(1, Math.trunc(page)))
  const items = buildPageItems(currentPage, totalPages)

  function selectPage(nextPage: number) {
    if (nextPage === currentPage || nextPage < 1 || nextPage > totalPages) return
    onPageChange(nextPage)
  }

  return (
    <nav aria-label={label} className={`${styles.nav} ${className}`}>
      <button
        type="button"
        aria-label="صفحهٔ قبلی"
        disabled={currentPage === 1}
        onClick={() => selectPage(currentPage - 1)}
        className={styles.button}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>

      <span className={styles.summary}>
        صفحه {currentPage.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
      </span>

      <ul className={styles.list}>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className={styles.ellipsis}>
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === currentPage ? 'page' : undefined}
                onClick={() => selectPage(item)}
                className={`${styles.button} ${item === currentPage ? styles.active : ''}`}
              >
                {item.toLocaleString('fa-IR')}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        aria-label="صفحهٔ بعدی"
        disabled={currentPage === totalPages}
        onClick={() => selectPage(currentPage + 1)}
        className={styles.button}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
    </nav>
  )
}
