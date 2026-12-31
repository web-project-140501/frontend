import { Search } from 'lucide-react'
import { useEffect, useEffectEvent, useState, type FormEvent } from 'react'
import type { Category } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Toman } from '@/shared/ui/Toman'
import { toPersianDigits } from '@/shared/utils/digits'
import type { ProductFilters } from '../api/productsApi'
import { readRange } from '../utils/catalogParams'
import styles from './CatalogFilters.module.css'

type Props = {
  categories: Category[]
  filters: ProductFilters
  mobile?: boolean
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

export function CatalogFilters({ categories, filters, onApply, mobile = false }: Props) {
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

  return (
    <form className={styles.filters} onSubmit={submit}>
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
      {mobile && <Button type="submit">اعمال فیلترها</Button>}
    </form>
  )
}
