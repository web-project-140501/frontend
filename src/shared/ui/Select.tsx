import { useId, type ComponentProps } from 'react'
import { Field } from './Field'
import styles from './Field.module.css'

type SelectProps = ComponentProps<'select'> & {
  label: string
  error?: string
}

export function Select({ label, error, id, className = '', ...props }: SelectProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <Field id={fieldId} label={label} error={error}>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${styles.input} ${className}`}
        {...props}
      />
    </Field>
  )
}
