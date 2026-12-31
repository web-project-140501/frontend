import { Minus, Plus, Trash2 } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { toEnglishDigits, toPersianDigits } from '@/shared/utils/digits'
import { Field } from './Field'
import styles from './QuantityInput.module.css'

type QuantityInputProps = {
  value: number
  onChange: (value: number) => void
  // Wait for the whole number before persisting a typed change to the cart.
  commitOnBlur?: boolean
  onValidityChange?: (valid: boolean) => void
  label?: string
  // Filled is bigger, with a soft background and no lines.
  variant?: 'outline' | 'filled'
  // At the lowest value, the minus button becomes a remove button.
  onRemove?: () => void
  removeLabel?: string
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
  onValidityChange,
  commitOnBlur = false,
  label = 'تعداد',
  variant = 'outline',
  onRemove,
  removeLabel = 'حذف',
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
  const [draft, setDraft] = useState<string | null>(null)

  const current = draft && isValid(draft) ? Number(draft) : value
  const removes = onRemove !== undefined && current <= min
  const canDecrement = !disabled && (removes || current > min)
  const iconSize = variant === 'filled' ? 18 : 16
  const DecrementIcon = removes ? Trash2 : Minus
  const canIncrement = !disabled && current < highest
  const showsMax = !disabled && !error && current >= highest
  let descriptionId: string | undefined
  if (error) descriptionId = `${fieldId}-error`
  else if (showsMax) descriptionId = `${fieldId}-max`

  function setValue(nextValue: number) {
    setDraft(null)
    onValidityChange?.(true)
    const next = Math.min(highest, Math.max(min, nextValue))
    if (next !== value) onChange(next)
  }

  function isValid(text: string) {
    return /^\d+$/.test(text) && Number(text) >= min && Number(text) <= highest
  }

  function handleType(text: string) {
    const digits = toEnglishDigits(text)
    // Do not turn a negative or decimal quantity into a different order.
    const next = onValidityChange && digits.length !== text.length ? text : digits
    setDraft(next)
    const valid = isValid(next)
    onValidityChange?.(valid)
    if (!commitOnBlur && valid && Number(next) !== value) onChange(Number(next))
  }

  function commitDraft() {
    if (onValidityChange && draft !== null && !isValid(draft)) return
    if (draft) setValue(Number(draft))
    else setDraft(null)
  }

  // Let the step button commit the result once, instead of blurring and saving twice.
  function keepDraft(event: MouseEvent) {
    if (commitOnBlur && draft !== null) event.preventDefault()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') commitDraft()
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      setValue(current + (event.key === 'ArrowUp' ? 1 : -1))
    }
  }

  return (
    <Field id={fieldId} label={label} error={error}>
      <div
        className={`${styles.control} ${variant === 'filled' ? styles.filled : ''} ${error ? styles.controlError : ''} ${disabled ? styles.controlDisabled : ''} ${className}`}
      >
        <button
          type="button"
          aria-label="افزایش تعداد"
          disabled={!canIncrement}
          onMouseDown={keepDraft}
          onClick={() => setValue(current + 1)}
          className={styles.stepButton}
        >
          <Plus size={iconSize} aria-hidden="true" />
        </button>

        {/* A number input cannot show Persian digits, so this is a text input with the same role. */}
        <div className={styles.number}>
          <input
            id={fieldId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="spinbutton"
            aria-valuenow={current}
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
          aria-label={removes ? removeLabel : 'کاهش تعداد'}
          disabled={!canDecrement}
          onMouseDown={keepDraft}
          onClick={() => (removes ? onRemove() : setValue(current - 1))}
          className={`${styles.stepButton} ${removes ? styles.removeButton : ''}`}
        >
          <DecrementIcon size={iconSize} aria-hidden="true" />
        </button>
      </div>
    </Field>
  )
}
