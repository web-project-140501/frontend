import { Columns2, X } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import type { useSelection } from '../hooks/useSelection'
import styles from './ComparisonBar.module.css'

export function ComparisonBar({ selection }: { selection: ReturnType<typeof useSelection> }) {
  const { query, ids, full, search, clear, toggle } = selection
  if (!ids.length) return null
  return (
    <section className={styles.bar} aria-label="انتخاب‌های مقایسه">
      <div className={styles.info}>
        <span role="status">
          {full
            ? 'حداکثر چهار کالا قابل مقایسه است'
            : ids.length.toLocaleString('fa-IR') + ' از ۴ کالا'}
        </span>
        <button type="button" className={styles.clear} onClick={clear}>
          حذف همه
        </button>
      </div>
      <div className={styles.photos}>
        {query.data?.items.map(({ product }) => (
          <button
            key={product.id}
            type="button"
            onClick={() => toggle(product.id)}
            aria-label={`حذف ${product.title} از مقایسه`}
            title={product.title}
          >
            <img src={product.images[0] || '/product-placeholder.svg'} alt="" />
            <X aria-hidden="true" size={16} />
          </button>
        ))}
      </div>
      {query.isError ? (
        <Button onClick={() => query.refetch()}>تلاش دوباره</Button>
      ) : ids.length < 2 ? (
        <Button disabled>حداقل ۲ کالا</Button>
      ) : (
        <ButtonLink to={{ pathname: '/compare', search }}>
          <Columns2 size={16} aria-hidden="true" />
          مقایسه
        </ButtonLink>
      )}
    </section>
  )
}
