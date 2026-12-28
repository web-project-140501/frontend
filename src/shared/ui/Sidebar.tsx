import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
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

function trapTab(event: KeyboardEvent, drawer: HTMLElement) {
  // The header and footer can also contain controls.
  const controls = drawer.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, [tabindex]',
  )
  const tabbable = Array.from(controls).filter(
    (node) =>
      node.tabIndex >= 0 &&
      !node.matches(':disabled, [type="hidden"]') &&
      !node.closest('[hidden], [inert]') &&
      node.checkVisibility?.({ visibilityProperty: true }) !== false,
  )
  const first = tabbable[0]
  const last = tabbable.at(-1)
  const active = document.activeElement
  if (active === drawer || !drawer.contains(active) || active === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target?.focus()
  }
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
  const drawerRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [desktop] = useState(() => window.matchMedia?.('(min-width: 40rem)'))
  const [isDesktop, setIsDesktop] = useState(desktop?.matches ?? false)
  const drawerOpen = open && !isDesktop && !!onOpenChange

  useEffect(() => {
    if (!desktop) return
    const update = () => setIsDesktop(desktop.matches)
    desktop.addEventListener('change', update)
    return () => desktop.removeEventListener('change', update)
  }, [desktop])

  useEffect(() => {
    if (!drawerOpen) return
    const opener = document.activeElement
    closeButtonRef.current?.focus({ preventScroll: true })
    return () => {
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [drawerOpen])

  useEffect(() => {
    if (!drawerOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return
      if (event.key === 'Escape') onOpenChange?.(false)
      if (event.key === 'Tab' && drawerRef.current) trapTab(event, drawerRef.current)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [drawerOpen, onOpenChange])

  function handleItemSelect(item: SidebarItem) {
    if (item.disabled) return
    item.onSelect?.()
    onOpenChange?.(false)
  }

  return (
    <>
      {drawerOpen && (
        <div aria-hidden="true" onClick={() => onOpenChange(false)} className={styles.backdrop} />
      )}

      <aside
        ref={drawerRef}
        tabIndex={drawerOpen ? -1 : undefined}
        inert={!isDesktop && !open}
        role={drawerOpen ? 'dialog' : undefined}
        aria-modal={drawerOpen || undefined}
        aria-label={drawerOpen ? label : undefined}
        className={`${styles.sidebar} ${open ? styles.open : ''} ${className}`}
      >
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
