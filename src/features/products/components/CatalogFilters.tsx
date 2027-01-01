import { Search } from 'lucide-react'
import { useEffect, useEffectEvent, useId, useState, type FormEvent } from 'react'
import type { Category } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { Dialog } from '@/shared/ui/Dialog'
import { Input } from '@/shared/ui/Input'
import { Toman } from '@/shared/ui/Toman'
import { toPersianDigits } from '@/shared/utils/digits'
import type { ProductFilters } from '../api/productsApi'
import { useProducts } from '../api/useProducts'
import { readRange } from '../utils/catalogParams'
import styles from './CatalogFilters.module.css'

type Props = {
  categories: Category[]
  filters: ProductFilters
  onClose?: () => void
  onApply: (changes: Record<string, string | number | undefined>, live?: boolean) => void
}

// Restore only the field changed by navigation or a removed chip, without losing focus.
function useDraft(value: string) {
  const [source, setSource] = useState(value)
  const [draft, setDraft] = useState(value)
  if (source !== value) {
    setSource(value)
    if (draft.trim() !== value) setDraft(value)
  }
  return [draft, setDraft] as const
}

export function CatalogFilters({ categories, filters, onApply, onClose }: Props) {
  const mobile = !!onClose
  const formId = useId()
  const [q, setQ] = useDraft(filters.q ?? '')
  const [category, setCategory] = useDraft(filters.category_id ?? '')
  const [min, setMin] = useDraft(toPersianDigits(String(filters.min_price ?? '')))
  const [max, setMax] = useDraft(toPersianDigits(String(filters.max_price ?? '')))
  const range = readRange(min, max)
  const invalid = !!(range.errors.min || range.errors.max)
  const nameChanged = q.trim() !== (filters.q ?? '').trim()
  const priceChanged =
    !invalid && (range.min !== filters.min_price || range.max !== filters.max_price)

  const update = useEffectEvent(() => {
    onApply(
      {
        ...(nameChanged && { q: q.trim() }),
        ...(priceChanged && { min: range.min, max: range.max }),
      },
      true,
    )
  })
  useEffect(() => {
    if (mobile || (!nameChanged && !priceChanged)) return
    const timer = window.setTimeout(update, 250)
    return () => window.clearTimeout(timer)
  }, [mobile, nameChanged, priceChanged, q, min, max])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (invalid) {
      event.currentTarget
        .querySelector<HTMLInputElement>(range.errors.min ? '[name=min]' : '[name=max]')
        ?.focus()
      return
    }
    onApply({ q: q.trim(), category, min: range.min, max: range.max })
  }

  const form = (
    <form id={formId} className={styles.filters} onSubmit={submit}>
      <Input
        label="نام کالا"
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        icon={<Search size={18} aria-hidden="true" />}
      />
      <fieldset>
        <legend>دسته‌بندی</legend>
        {[{ id: '', name: 'همهٔ دسته‌ها' }, ...categories].map(({ id, name }) => (
          <label key={id} className={styles.choice}>
            <input
              type="radio"
              name="category"
              value={id}
              checked={category === id}
              onChange={() => {
                setCategory(id)
                if (!mobile) onApply({ category: id })
              }}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>محدودهٔ قیمت</legend>
        <Input
          name="min"
          label="حداقل قیمت (تومان)"
          inputMode="numeric"
          dir="ltr"
          value={min}
          onChange={(e) => setMin(toPersianDigits(e.target.value))}
          error={range.errors.min}
        />
        <Input
          name="max"
          label="حداکثر قیمت (تومان)"
          inputMode="numeric"
          dir="ltr"
          value={max}
          onChange={(e) => setMax(toPersianDigits(e.target.value))}
          error={range.errors.max}
        />
        {!range.errors.min && !range.errors.max && (min.trim() || max.trim()) && (
          <div className={styles.preview}>
            {range.min !== undefined && (
              <span>
                از <Toman amount={range.min} />
              </span>
            )}
            {range.max !== undefined && (
              <span>
                تا <Toman amount={range.max} />
              </span>
            )}
          </div>
        )}
      </fieldset>
    </form>
  )
  if (!onClose) return form

  return (
    <Dialog
      title="فیلترها"
      size="sm"
      onClose={onClose}
      footer={
        invalid ? (
          <Button type="submit" form={formId} className={styles.show}>
            اصلاح محدودهٔ قیمت
          </Button>
        ) : (
          <ResultCount
            formId={formId}
            filters={{
              category_id: category || undefined,
              q: q.trim() || undefined,
              min_price: range.min,
              max_price: range.max,
            }}
          />
        )
      }
    >
      {form}
    </Dialog>
  )
}

// Keep an unconfirmed mobile selection out of the URL. Closing the dialog cancels it.
function ResultCount({ filters, formId }: { filters: ProductFilters; formId: string }) {
  const [current, setCurrent] = useState(filters)
  const { q, category_id, min_price, max_price } = filters
  const pending =
    current.q !== q || current.min_price !== min_price || current.max_price !== max_price
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => setCurrent({ q, min_price, max_price }), 250)
    return () => window.clearTimeout(timer)
  }, [pending, q, min_price, max_price])
  const { data } = useProducts({ ...current, category_id, page_size: 1 })
  return (
    <Button className={styles.show} type="submit" form={formId} aria-live="polite">
      {!pending && data ? 'مشاهدهٔ ' + data.count.toLocaleString('fa-IR') + ' کالا' : 'مشاهدهٔ نتایج'}
    </Button>
  )
}
