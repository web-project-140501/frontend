import { useId, type ComponentProps } from 'react'
import { Field } from './Field'
import styles from './Field.module.css'

type TextareaProps = ComponentProps<'textarea'> & {
  label: string
  error?: string
}

export function Textarea({
  label,
  error,
  id,
  className = '',
  // Never empty, because the styles use it to know that the box has no value.
  placeholder = ' ',
  ...props
}: TextareaProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <Field id={fieldId} label={label} error={error} title="onBorder">
      <textarea
        id={fieldId}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${styles.input} ${styles.textarea} ${className}`}
        placeholder={placeholder}
        {...props}
      />
    </Field>
  )
}
