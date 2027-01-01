import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Alert } from '@/shared/ui/Alert'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { ComparisonTable } from './components/ComparisonTable'
import { useSelection } from './hooks/useSelection'
import styles from './ComparePage.module.css'

export function ComparePage() {
  const { ids, query, full, toggle, search } = useSelection()
  const [differencesOnly, setDifferencesOnly] = useState(false)
  const back = { pathname: '/products', search }
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />
  if (!ids.length)
    return (
      <EmptyState
        title="مقایسهٔ کالاها"
        description={
          query.data?.missing
            ? 'کالاهای انتخابی دیگر در فروشگاه نیستند.'
            : 'از فهرست کالاها دو تا چهار کالا برای مقایسه انتخاب کنید.'
        }
      >
        <ButtonLink to={back}>انتخاب کالاها</ButtonLink>
      </EmptyState>
    )
  if (!query.data) return <Spinner />
  return (
    <section className={styles.page}>
      <div className={styles.heading}>
        <h1>مقایسهٔ کالاها</h1>
        <ButtonLink variant="secondary" to={back}>
          <ArrowRight size={18} aria-hidden="true" />
          {full ? 'بازگشت به کالاها' : 'افزودن کالا'}
        </ButtonLink>
      </div>
      {query.data.missing > 0 && (
        <Alert variant="warning">بعضی از کالاهای انتخابی دیگر در فروشگاه نیستند.</Alert>
      )}
      {ids.length === 1 ? (
        <Alert>یک کالای دیگر برای مقایسه انتخاب کنید.</Alert>
      ) : (
        <div className={styles.controls}>
          <Checkbox
            label="فقط نمایش تفاوت‌ها"
            checked={differencesOnly}
            onChange={(event) => setDifferencesOnly(event.target.checked)}
          />
          <p>
            {differencesOnly
              ? 'ردیف‌های یکسان پنهان شده‌اند.'
              : 'قیمت و موجودی هر مدل را در ردیف آخر ببینید.'}
            {ids.length > 2 && (
              <span className={styles.hint}>
                برای دیدن هر {ids.length.toLocaleString('fa-IR')} کالا، جدول را به طرفین بکشید.
              </span>
            )}
          </p>
        </div>
      )}
      <ComparisonTable
        differencesOnly={differencesOnly && ids.length > 1}
        items={query.data.items}
        onRemove={toggle}
      />
    </section>
  )
}
