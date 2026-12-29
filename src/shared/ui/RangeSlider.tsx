import { useId, type CSSProperties } from 'react'
import fieldStyles from './Field.module.css'
import styles from './Slider.module.css'

type RangeSliderProps = {
  label: string
  // The chosen lower and upper number.
  value: [number, number]
  onChange: (value: [number, number]) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  error?: string
  formatValue?: (value: number) => string
  className?: string
}

const defaultFormatValue = (value: number) => value.toLocaleString('fa-IR')

/** A slider with two handles, for choosing a range such as a lowest and highest price. */
export function RangeSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  error,
  formatValue = defaultFormatValue,
  className = '',
}: RangeSliderProps) {
  const labelId = useId()
  const errorId = useId()
  const safeMax = Math.max(min, max)
  const from = Math.min(safeMax, Math.max(min, value[0]))
  const to = Math.min(safeMax, Math.max(from, value[1]))

  // Where a number is on the track, from 0 to 1.
  const position = (number: number) => (safeMax > min ? (number - min) / (safeMax - min) : 0)

  const inputProps = {
    type: 'range',
    min,
    max: safeMax,
    step,
    disabled: disabled || safeMax === min,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div role="group" aria-labelledby={labelId} className={`${fieldStyles.field} ${className}`}>
      <div className={styles.header}>
        <span id={labelId} className={fieldStyles.label}>
          {label}
        </span>
        <span className={styles.currentValue}>
          {formatValue(from)} تا {formatValue(to)}
        </span>
      </div>

      <div
        className={`${styles.control} ${disabled ? styles.disabled : ''} ${error ? styles.errorControl : ''}`}
      >
        <span aria-hidden="true" className={styles.track}>
          <span
            className={`${styles.fill} ${styles.rangeFill}`}
            style={{ '--from': position(from), '--to': position(to) } as CSSProperties}
          />
        </span>
        <input
          {...inputProps}
          aria-label="حداقل"
          aria-valuetext={formatValue(from)}
          value={from}
          onChange={(event) => onChange([Math.min(Number(event.target.value), to), to])}
          className={`${styles.input} ${styles.rangeInput}`}
          // When both handles meet near the end, this one must be on top to be dragged back.
          style={{ zIndex: position(from) > 0.5 ? 1 : 0 }}
        />
        <input
          {...inputProps}
          aria-label="حداکثر"
          aria-valuetext={formatValue(to)}
          value={to}
          onChange={(event) => onChange([from, Math.max(Number(event.target.value), from)])}
          className={`${styles.input} ${styles.rangeInput}`}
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
