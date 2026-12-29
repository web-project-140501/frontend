import { Minus, Plus } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { toEnglishDigits, toPersianDigits } from '@/shared/utils/digits'
import { Field } from './Field'
import styles from './QuantityInput.module.css'

type QuantityInputProps = {
  value: number
  onChange: (value: number) => void
  label?: string
  min?: number
  max?: number
  disabled?: boolean
  error?: string
  id?: string
  className?: string
}

export function QuantityInput({
  value,
  onChange,
  label = 'تعداد',
  min = 1,
  max = Infinity,
  disabled = false,
  error,
  id,
  className = '',
}: QuantityInputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const highest = Math.max(min, max)
  // The typed text, in English digits, until it becomes a valid value.
  const [draft, setDraft] = useState<string | null>(null)

  const canDecrement = !disabled && value > min
  const canIncrement = !disabled && value < highest
  const showsMax = !disabled && !error && value >= highest
  let descriptionId: string | undefined
  if (error) descriptionId = `${fieldId}-error`
  else if (showsMax) descriptionId = `${fieldId}-max`

  function setValue(nextValue: number) {
    setDraft(null)
    const next = Math.min(highest, Math.max(min, nextValue))
    if (next !== value) onChange(next)
  }

  function handleType(text: string) {
    const digits = toEnglishDigits(text)
    setDraft(digits)
    const typed = Number(digits)
    if (digits !== '' && typed >= min && typed <= highest && typed !== value) onChange(typed)
  }

  function commitDraft() {
    if (draft) setValue(Number(draft))
    else setDraft(null)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') commitDraft()
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      setValue(value + (event.key === 'ArrowUp' ? 1 : -1))
    }
  }

  return (
    <Field id={fieldId} label={label} error={error}>
      <div
        className={`${styles.control} ${error ? styles.controlError : ''} ${disabled ? styles.controlDisabled : ''} ${className}`}
      >
        <button
          type="button"
          aria-label="افزایش تعداد"
          disabled={!canIncrement}
          onClick={() => setValue(value + 1)}
          className={styles.stepButton}
        >
          <Plus size={16} aria-hidden="true" />
        </button>

        {/* A number input cannot show Persian digits, so this is a text input with the same role. */}
        <div className={styles.number}>
          <input
            id={fieldId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="spinbutton"
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={Number.isFinite(highest) ? highest : undefined}
            disabled={disabled}
            value={toPersianDigits(draft ?? String(value))}
            aria-invalid={error ? true : undefined}
            aria-describedby={descriptionId}
            onChange={(event) => handleType(event.target.value)}
            onBlur={commitDraft}
            onKeyDown={handleKeyDown}
            className={`${styles.input} ${showsMax ? styles.inputAtMax : ''}`}
          />
          {showsMax && (
            <span id={descriptionId} className={styles.max}>
              حداکثر
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label="کاهش تعداد"
          disabled={!canDecrement}
          onClick={() => setValue(value - 1)}
          className={styles.stepButton}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
      </div>
    </Field>
  )
}
