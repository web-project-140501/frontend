import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Sidebar.module.css'

export type SidebarItem = {
  id: string
  label: string
  href?: string
  icon?: ReactNode
  badge?: string | number
  active?: boolean
  disabled?: boolean
  onSelect?: () => void
}

type SidebarProps = {
  title?: string
  label?: string
  items: SidebarItem[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  header?: ReactNode
  footer?: ReactNode
  className?: string
}

function formatBadge(badge: string | number) {
  return typeof badge === 'number' ? badge.toLocaleString('fa-IR') : badge
}

export function Sidebar({
  title,
  label = 'منوی کناری',
  items,
  open = false,
  onOpenChange,
  header,
  footer,
  className = '',
}: SidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      closeButtonRef.current?.focus()
    } else if (!open && wasOpenRef.current) {
      previousFocusRef.current?.focus()
      previousFocusRef.current = null
    }
    wasOpenRef.current = open
  }, [open])

  useEffect(() => {
    if (!open || !onOpenChange) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onOpenChange?.(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  function handleItemSelect(item: SidebarItem) {
    if (item.disabled) return
    item.onSelect?.()
    onOpenChange?.(false)
  }

  return (
    <>
      {open && onOpenChange && (
        <div aria-hidden="true" onClick={() => onOpenChange(false)} className={styles.backdrop} />
      )}

      <aside className={`${styles.sidebar} ${open ? styles.open : ''} ${className}`}>
        {(title || header || onOpenChange) && (
          <div className={styles.top}>
            <div className={styles.headerContent}>
              {title && <h2 className={styles.title}>{title}</h2>}
              {header}
            </div>
            {onOpenChange && (
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="بستن منو"
                onClick={() => onOpenChange(false)}
                className={styles.close}
              >
                <X size={20} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <nav aria-label={label} className={styles.nav}>
          <ul className={styles.list}>
            {items.map((item) => {
              const itemClass = `${styles.item} ${item.active ? styles.active : ''} ${item.disabled ? styles.disabled : ''}`
              const content = (
                <>
                  {item.icon && (
                    <span aria-hidden="true" className={styles.icon}>
                      {item.icon}
                    </span>
                  )}
                  <span className={styles.itemLabel}>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={styles.badge}>{formatBadge(item.badge)}</span>
                  )}
                </>
              )

              return (
                <li key={item.id}>
                  {item.href && !item.disabled ? (
                    <Link
                      to={item.href}
                      aria-current={item.active ? 'page' : undefined}
                      onClick={() => handleItemSelect(item)}
                      className={itemClass}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={item.disabled}
                      aria-current={item.active ? 'page' : undefined}
                      onClick={() => handleItemSelect(item)}
                      className={itemClass}
                    >
                      {content}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        {footer && <div className={styles.footer}>{footer}</div>}
      </aside>
    </>
  )
}
