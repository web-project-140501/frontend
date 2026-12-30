import { useId, type ComponentProps, type ReactNode } from 'react'
import { Field } from './Field'
import styles from './Field.module.css'

type InputProps = ComponentProps<'input'> & {
  label: string
  error?: string
  // An icon on the right, and a small button on the left, such as the eye of a password.
  icon?: ReactNode
  action?: ReactNode
}

export function Input({
  label,
  error,
  icon,
  action,
  id,
  className = '',
  // Never empty, because the styles use it to know that the box has no value.
  placeholder = ' ',
  ...props
}: InputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <Field id={fieldId} label={label} error={error} title="onBorder">
      {icon && <span className={styles.icon}>{icon}</span>}
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${styles.input} ${icon ? styles.withIcon : ''} ${action ? styles.withAction : ''} ${className}`}
        placeholder={placeholder}
        {...props}
      />
      {action && <span className={styles.action}>{action}</span>}
    </Field>
  )
}
