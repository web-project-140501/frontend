import { useId } from 'react'
import styles from './RadioGroup.module.css'

type RadioOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

type RadioGroupProps = {
  label: string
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
      <div className={styles.options}>
        {options.map((option) => (
          <label
            key={option.value}
            className={`${styles.option} ${error ? styles.optionError : ''}`}
          >
            <input
              type="radio"
              name={radioName}
              value={option.value}
              checked={value !== undefined ? value === option.value : undefined}
              defaultChecked={value === undefined ? defaultValue === option.value : undefined}
              disabled={disabled || option.disabled}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange?.(option.value)}
              className={styles.radio}
            />
            <span className={styles.text}>
              <span className={styles.optionLabel}>{option.label}</span>
              {option.description && (
                <span className={styles.description}>{option.description}</span>
              )}
            </span>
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
