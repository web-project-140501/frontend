import { useId, type ComponentProps } from 'react'
import { Field } from './Field'
import styles from './Field.module.css'

type InputProps = ComponentProps<'input'> & {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <Field id={fieldId} label={label} error={error} title="onBorder">
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${styles.input} ${className}`}
        {...props}
      />
    </Field>
  )
}
