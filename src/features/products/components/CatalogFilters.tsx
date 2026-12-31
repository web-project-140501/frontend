import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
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
  onApply: (values: { q: string; category: string; min?: number; max?: number }) => void
}

export function CatalogFilters({ categories, filters, onApply }: Props) {
  const [min, setMin] = useState(
    filters.min_price?.toLocaleString('fa-IR', { useGrouping: false }) ?? '',
  )
  const [max, setMax] = useState(
    filters.max_price?.toLocaleString('fa-IR', { useGrouping: false }) ?? '',
  )
  const [submitted, setSubmitted] = useState(false)
  const range = readRange(min, max)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    const form = event.currentTarget
    if (range.errors.min || range.errors.max) {
      form.querySelector<HTMLInputElement>(range.errors.min ? '[name=min]' : '[name=max]')?.focus()
      return
    }
    const values = new FormData(form)
    onApply({
      q: String(values.get('q')).trim(),
      category: String(values.get('category') ?? ''),
      min: range.min,
      max: range.max,
    })
  }

  return (
    <form className={styles.filters} onSubmit={submit}>
      <Input
        label="نام کالا"
        name="q"
        defaultValue={filters.q}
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
              defaultChecked={(filters.category_id ?? '') === id}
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
          error={submitted ? range.errors.min : undefined}
        />
        <Input
          name="max"
          label="حداکثر قیمت (تومان)"
          inputMode="numeric"
          dir="ltr"
          value={max}
          onChange={(e) => setMax(toPersianDigits(e.target.value))}
          error={submitted ? range.errors.max : undefined}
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
      <Button type="submit">اعمال فیلترها</Button>
    </form>
  )
}
