import { useId, type ComponentProps } from 'react'
import styles from './Switch.module.css'

type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'> & {
  label: string
  description?: string
}

/** Turns one setting on or off right away. In a form that is sent later, use Checkbox. */
export function Switch({ label, description, id, className = '', ...props }: SwitchProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const descriptionId = `${inputId}-description`

  return (
    <div className={`${styles.row} ${className}`}>
      <span className={styles.text}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
        {description && (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        )}
      </span>
      <input
        {...props}
        id={inputId}
        type="checkbox"
        role="switch"
        aria-describedby={description ? descriptionId : undefined}
        className={styles.switch}
      />
    </div>
  )
}
