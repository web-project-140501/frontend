import styles from './Progress.module.css'

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger'

type ProgressProps = {
  value?: number
  max?: number
  label: string
  variant?: ProgressVariant
  showValue?: boolean
  className?: string
}

export function Progress({
  value,
  max = 100,
  label,
  variant = 'primary',
  showValue = false,
  className = '',
}: ProgressProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100
  const isDeterminate = value !== undefined && Number.isFinite(value)
  const clampedValue = isDeterminate ? Math.min(safeMax, Math.max(0, value)) : 0
  const percent = isDeterminate ? Math.round((clampedValue / safeMax) * 100) : 0

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {showValue && isDeterminate && (
          <span className={styles.value}>{percent.toLocaleString('fa-IR')}٪</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={isDeterminate ? clampedValue : undefined}
        className={styles.track}
      >
        <div
          className={`${styles.fill} ${styles[variant]} ${isDeterminate ? '' : styles.indeterminate}`}
          style={isDeterminate ? { inlineSize: `${percent}%` } : undefined}
        />
      </div>
    </div>
  )
}
