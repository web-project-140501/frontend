import type { ReactNode } from 'react'
import styles from './Button.module.css'

type ButtonGroupProps = {
  // Says what the buttons are for. Read by screen readers, not shown.
  label: string
  children: ReactNode
  className?: string
}

// Joins related Buttons and ButtonLinks, such as the actions of one product, in one box.
export function ButtonGroup({ label, children, className = '' }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} className={`${styles.group} ${className}`}>
      {children}
    </div>
  )
}
