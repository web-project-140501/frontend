import { Star } from 'lucide-react'
import { useId, useState } from 'react'
import styles from './Rating.module.css'

type RatingProps = {
  value: number
  label?: string
  max?: number
  count?: number
  onChange?: (value: number) => void
  disabled?: boolean
  name?: string
  className?: string
}

export function Rating({
  value,
  label = 'امتیاز',
  max = 5,
  count,
  onChange,
  disabled = false,
  name,
  className = '',
}: RatingProps) {
  const generatedId = useId()
  const radioName = name ?? generatedId
  const [hoveredValue, setHoveredValue] = useState<number | null>(null)

  const safeMax = Math.max(1, Math.trunc(max))
  const clampedValue = Math.min(safeMax, Math.max(0, value))
  const formattedValue = clampedValue.toLocaleString('fa-IR', { maximumFractionDigits: 1 })
  const formattedMax = safeMax.toLocaleString('fa-IR')
  const hasCount = count !== undefined && count >= 0
  const formattedCount = hasCount ? count.toLocaleString('fa-IR') : ''
  const stars = Array.from({ length: safeMax }, (_, index) => index + 1)

  if (!onChange) {
    const ariaLabel = hasCount
      ? `${label} ${formattedValue} از ${formattedMax}، از ${formattedCount} نظر`
      : `${label} ${formattedValue} از ${formattedMax}`

    return (
      <div role="img" aria-label={ariaLabel} className={`${styles.rating} ${className}`}>
        <span aria-hidden="true" className={styles.stars}>
          {stars.map((starValue) => {
            const fillPercent = Math.min(1, Math.max(0, clampedValue - (starValue - 1))) * 100

            return (
              <span key={starValue} className={styles.star}>
                <Star size={20} aria-hidden="true" className={styles.emptyStar} />
                {fillPercent > 0 && (
                  <span className={styles.fillMask} style={{ width: `${fillPercent}%` }}>
                    <Star size={20} aria-hidden="true" className={styles.filledStar} />
                  </span>
                )}
              </span>
            )
          })}
        </span>
        {hasCount && (
          <span aria-hidden="true" className={styles.count}>
            ({formattedCount})
          </span>
        )}
      </div>
    )
  }

  const activeValue = disabled ? clampedValue : (hoveredValue ?? clampedValue)

  return (
    <fieldset
      disabled={disabled}
      className={`${styles.fieldset} ${disabled ? styles.disabled : ''} ${className}`}
    >
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.interactiveRow}>
        <div className={styles.stars} onMouseLeave={() => setHoveredValue(null)}>
          {stars.map((starValue) => {
            const isFilled = starValue <= activeValue
            const isChecked = clampedValue > 0 && Math.round(clampedValue) === starValue

            return (
              <label
                key={starValue}
                className={styles.option}
                onMouseEnter={() => {
                  if (!disabled) setHoveredValue(starValue)
                }}
              >
                <input
                  type="radio"
                  name={radioName}
                  value={starValue}
                  checked={isChecked}
                  disabled={disabled}
                  aria-label={`${starValue.toLocaleString('fa-IR')} از ${formattedMax}`}
                  onChange={() => onChange(starValue)}
                  className="visually-hidden"
                />
                <Star
                  size={24}
                  aria-hidden="true"
                  className={isFilled ? styles.filledStarInteractive : styles.emptyStarInteractive}
                />
              </label>
            )
          })}
        </div>
        {hasCount && <span className={styles.count}>({formattedCount})</span>}
      </div>
    </fieldset>
  )
}
