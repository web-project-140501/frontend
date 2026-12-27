import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import styles from './Dialog.module.css'

export type DialogSize = 'sm' | 'md' | 'lg'

type DialogProps = {
  title: string
  onClose: () => void
  size?: DialogSize
  description?: string
  footer?: ReactNode
  children: ReactNode
  className?: string
}

// Show it only while it is needed: {isOpen && <Dialog ... />}
export function Dialog({
  title,
  onClose,
  size = 'md',
  description,
  footer,
  children,
  className = '',
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  // Closing before unmount returns keyboard focus to the button that opened the dialog.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={handleBackdropClick}
      className={`${styles.dialog} ${styles[size]} ${className}`}
    >
      <div className={styles.surface}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className={styles.description}>
                {description}
              </p>
            )}
          </div>
          <button type="button" aria-label="بستن پنجره" onClick={onClose} className={styles.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.body}>{children}</div>

        {footer && <footer className={styles.footer}>{footer}</footer>}
      </div>
    </dialog>
  )
}
