import { useId, type CSSProperties } from 'react'
import fieldStyles from './Field.module.css'
import styles from './Slider.module.css'

type SliderProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  error?: string
  formatValue?: (value: number) => string
  id?: string
  name?: string
  className?: string
}

const defaultFormatValue = (value: number) => value.toLocaleString('fa-IR')

export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  error,
  formatValue = defaultFormatValue,
  id,
  name,
  className = '',
}: SliderProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-error`
  const safeMax = Math.max(min, max)
  const clampedValue = Math.min(safeMax, Math.max(min, value))
  // How much of the track is filled, from 0 to 1.
  const filled = safeMax > min ? (clampedValue - min) / (safeMax - min) : 0
  const formattedValue = formatValue(clampedValue)

  return (
    <div className={`${fieldStyles.field} ${className}`}>
      <div className={styles.header}>
        <label htmlFor={fieldId} className={fieldStyles.label}>
          {label}
        </label>
        <span className={styles.currentValue}>{formattedValue}</span>
      </div>

      <div
        className={`${styles.control} ${disabled ? styles.disabled : ''} ${error ? styles.errorControl : ''}`}
      >
        <span aria-hidden="true" className={styles.track}>
          <span className={styles.fill} style={{ '--filled': filled } as CSSProperties} />
        </span>
        <input
          id={fieldId}
          name={name}
          type="range"
          min={min}
          max={safeMax}
          step={step}
          value={clampedValue}
          disabled={disabled || safeMax === min}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-valuetext={formattedValue}
          onChange={(event) => onChange(Number(event.target.value))}
          className={styles.input}
        />
      </div>

      <div aria-hidden="true" className={styles.bounds}>
        <span>{formatValue(min)}</span>
        <span>{formatValue(safeMax)}</span>
      </div>

      {error && (
        <p id={errorId} className={fieldStyles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
