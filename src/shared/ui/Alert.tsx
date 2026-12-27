import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './Alert.module.css'

type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

type AlertProps = {
  variant?: AlertVariant
  title?: string
  onDismiss?: () => void
  className?: string
  children: ReactNode
}

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
} satisfies Record<AlertVariant, typeof Info>

export function Alert({
  variant = 'info',
  title,
  onDismiss,
  className = '',
  children,
}: AlertProps) {
  const Icon = icons[variant]
  const role = variant === 'warning' || variant === 'danger' ? 'alert' : 'status'

  return (
    <div role={role} className={`${styles.alert} ${styles[variant]} ${className}`}>
      <Icon size={20} aria-hidden="true" className={styles.icon} />
      <div className={styles.content}>
        {title && <p className={styles.title}>{title}</p>}
        <div className={styles.body}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="بستن پیام"
          onClick={onDismiss}
          className={styles.dismiss}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

