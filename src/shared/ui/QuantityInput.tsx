import { Minus, Plus } from 'lucide-react'
import { useId, useState } from 'react'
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

function clamp(num: number, min: number, max?: number) {
  const lowerBounded = Math.max(min, num)
  return max !== undefined ? Math.min(max, lowerBounded) : lowerBounded
}

export function QuantityInput({
  value,
  onChange,
  label = 'تعداد',
  min = 1,
  max,
  disabled = false,
  error,
  id,
  className = '',
}: QuantityInputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const effectiveMax = max !== undefined ? Math.max(min, max) : undefined
  const [draft, setDraft] = useState<string | null>(null)

  const canDecrement = !disabled && value > min
  const canIncrement = !disabled && (effectiveMax === undefined || value < effectiveMax)

  function commitValue(raw: string) {
    const trimmed = raw.trim()
    if (trimmed !== '') {
      const parsed = Number(trimmed)
      if (Number.isFinite(parsed)) {
        const next = clamp(Math.trunc(parsed), min, effectiveMax)
        if (next !== value) onChange(next)
      }
    }
    setDraft(null)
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
          onClick={() => {
            setDraft(null)
            onChange(clamp(value + 1, min, effectiveMax))
          }}
          className={styles.stepButton}
        >
          <Plus size={18} aria-hidden="true" />
        </button>

        <input
          id={fieldId}
          type="number"
          inputMode="numeric"
          min={min}
          max={effectiveMax}
          step={1}
          disabled={disabled}
          value={draft ?? String(value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          onChange={(event) => {
            const raw = event.target.value
            setDraft(raw)
            const parsed = Number(raw)
            if (
              raw.trim() !== '' &&
              Number.isInteger(parsed) &&
              parsed >= min &&
              (effectiveMax === undefined || parsed <= effectiveMax)
            ) {
              onChange(parsed)
            }
          }}
          onBlur={(event) => commitValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commitValue(event.currentTarget.value)
            }
          }}
          className={styles.input}
        />

        <button
          type="button"
          aria-label="کاهش تعداد"
          disabled={!canDecrement}
          onClick={() => {
            setDraft(null)
            onChange(clamp(value - 1, min, effectiveMax))
          }}
          className={styles.stepButton}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
      </div>
    </Field>
  )
}
