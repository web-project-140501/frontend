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

// Long lists always give 7 items, so the arrows do not move while someone clicks through pages.
function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', totalPages]
  }
  if (currentPage >= totalPages - 3) {
    const lastFive = [4, 3, 2, 1, 0].map((distance) => totalPages - distance)
    return [1, 'ellipsis', ...lastFive]
  }
  return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages]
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
        className={`${styles.button} ${styles.arrow}`}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>

      <span className={styles.summary}>
        صفحهٔ {currentPage.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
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
        className={`${styles.button} ${styles.arrow}`}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
    </nav>
  )
}
