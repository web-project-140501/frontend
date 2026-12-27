import { useEffect, useId, useRef, type ComponentProps } from 'react'
import styles from './Checkbox.module.css'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
  description?: string
  indeterminate?: boolean
  error?: string
}

export function Checkbox({
  label,
  description,
  indeterminate = false,
  error,
  id,
  disabled = false,
  className = '',
  ref,
  ...props
}: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const descriptionId = `${inputId}-description`
  const errorId = `${inputId}-error`
  const localRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (localRef.current) {
      localRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <label
        className={`${styles.option} ${error ? styles.optionError : ''} ${disabled ? styles.optionDisabled : ''}`}
      >
        <input
          {...props}
          ref={(node) => {
            localRef.current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={styles.checkbox}
        />
        <span className={styles.text}>
          <span className={styles.label}>{label}</span>
          {description && (
            <span id={descriptionId} className={styles.description}>
              {description}
            </span>
          )}
        </span>
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
