import type { ReactNode } from 'react'
import styles from './Field.module.css'

type FieldProps = {
  id: string
  label: string
  error?: string
  // On the border is for boxes people type in. Hidden is for boxes that show the title inside.
  title?: 'above' | 'onBorder' | 'hidden'
  children: ReactNode
}

// The title and error text around Input, Select, Textarea and similar fields.
// Pages do not use it directly.
export function Field({ id, label, error, title = 'above', children }: FieldProps) {
  const labelElement = (
    <label htmlFor={id} className={title === 'hidden' ? 'visually-hidden' : styles.label}>
      {label}
    </label>
  )

  return (
    <div className={styles.field}>
      {title === 'onBorder' ? (
        <div className={styles.box}>
          {labelElement}
          {children}
          {/* Draws the border. The legend has the size of the title and makes the gap for it. */}
          <fieldset aria-hidden="true" className={styles.outline}>
            <legend data-title={label} />
          </fieldset>
        </div>
      ) : (
        <>
          {labelElement}
          {children}
        </>
      )}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
