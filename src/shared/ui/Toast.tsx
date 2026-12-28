import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import styles from './Toast.module.css'
import {
  ToastContext,
  ToastItemsContext,
  useToast,
  type ToastItem,
  type ToastOptions,
  type ToastVariant,
} from './useToast'

const DEFAULT_DURATION_MS = 5000

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
} satisfies Record<ToastVariant, typeof Info>

type ToastProps = {
  title?: string
  description: string
  variant?: ToastVariant
  durationMs?: number
  onDismiss: () => void
  className?: string
}

export function Toast({
  title,
  description,
  variant = 'info',
  durationMs = 0,
  onDismiss,
  className = '',
}: ToastProps) {
  const Icon = icons[variant]
  const isUrgent = variant === 'warning' || variant === 'danger'
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const isPaused = isHovered || isFocused
  const remainingRef = useRef(durationMs)
  const startedAtRef = useRef<number | null>(null)

  useEffect(() => {
    remainingRef.current = durationMs
  }, [durationMs])

  useEffect(() => {
    if (durationMs <= 0 || isPaused) return
    const delay = Math.max(0, remainingRef.current)
    startedAtRef.current = Date.now()
    const timer = window.setTimeout(onDismiss, delay)

    return () => {
      window.clearTimeout(timer)
      if (startedAtRef.current !== null) {
        remainingRef.current = Math.max(
          0,
          remainingRef.current - (Date.now() - startedAtRef.current),
        )
        startedAtRef.current = null
      }
    }
  }, [durationMs, isPaused, onDismiss])

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={`${styles.toast} ${styles[variant]} ${className}`}
    >
      <Icon size={20} aria-hidden="true" className={styles.icon} />
      <div className={styles.content}>
        {title && <p className={styles.title}>{title}</p>}
        <p>{description}</p>
      </div>
      <button type="button" aria-label="بستن اعلان" onClick={onDismiss} className={styles.dismiss}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counterRef = useRef(0)

  const dismiss = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback((options: ToastOptions) => {
    counterRef.current += 1
    const id = `toast-${counterRef.current}`
    setItems((current) => [...current, { ...options, id }])
    return id
  }, [])

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      <ToastItemsContext.Provider value={items}>{children}</ToastItemsContext.Provider>
    </ToastContext.Provider>
  )
}

/** Shows the open toasts. The app places it once. */
export function ToastList({ className = '' }: { className?: string }) {
  const items = useContext(ToastItemsContext)
  const { dismiss } = useToast()

  return (
    <div className={`${styles.list} ${className}`}>
      {items.map((item) => (
        <ToastListItem key={item.id} item={item} dismiss={dismiss} />
      ))}
    </div>
  )
}

type ToastListItemProps = {
  item: ToastItem
  dismiss: (id: string) => void
}

function ToastListItem({ item, dismiss }: ToastListItemProps) {
  // The same function each time, because a new one would restart the timer.
  const handleDismiss = useCallback(() => dismiss(item.id), [dismiss, item.id])

  return (
    <Toast
      title={item.title}
      description={item.description}
      variant={item.variant}
      durationMs={item.durationMs ?? DEFAULT_DURATION_MS}
      onDismiss={handleDismiss}
    />
  )
}
