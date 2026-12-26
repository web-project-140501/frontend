import type { ReactNode } from 'react'
import styles from './Field.module.css'

type FieldProps = {
  id: string
  label: string
  error?: string
  children: ReactNode
}

// The label and error text around Input, Select and Textarea. Pages do not use it directly.
export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
