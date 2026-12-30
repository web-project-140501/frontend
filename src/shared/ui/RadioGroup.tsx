import type { LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import styles from './RadioGroup.module.css'

type RadioOption = {
  value: string
  label: ReactNode
  description?: string
  icon?: LucideIcon
  // Shown at the bottom of a card, such as a price.
  extra?: ReactNode
  disabled?: boolean
}

type RadioGroupProps = {
  label: string
  // Cards are for options with an icon and details, tiles for short ones such as a time.
  variant?: 'tiles' | 'cards'
  name?: string
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  error?: string
  disabled?: boolean
  className?: string
}

export function RadioGroup({
  label,
  variant = 'tiles',
  name,
  options,
  value,
  defaultValue,
  onChange,
  error,
  disabled = false,
  className = '',
}: RadioGroupProps) {
  const groupId = useId()
  const radioName = name ?? groupId
  const errorId = `${groupId}-error`

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? errorId : undefined}
      className={`${styles.fieldset} ${className}`}
    >
      <legend className={styles.legend}>{label}</legend>
      <div className={`${styles[variant]} ${error ? styles.withError : ''}`}>
        {options.map(({ icon: Icon, ...option }) => (
          <label key={option.value} className={styles.option}>
            {Icon && <Icon size={20} aria-hidden="true" className={styles.icon} />}
            <input
              type="radio"
              name={radioName}
              value={option.value}
              checked={value !== undefined ? value === option.value : undefined}
              defaultChecked={value === undefined ? defaultValue === option.value : undefined}
              disabled={disabled || option.disabled}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange?.(option.value)}
              className={variant === 'cards' ? styles.radio : 'visually-hidden'}
            />
            {/* The spaces keep the texts apart for screen readers. */}
            <span className={styles.label}>{option.label}</span>{' '}
            {option.description && <span className={styles.description}>{option.description}</span>}{' '}
            {option.extra && <span className={styles.extra}>{option.extra}</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </fieldset>
  )
}
