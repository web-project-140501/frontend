import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import styles from './ConfirmDialog.module.css'

type ConfirmDialogProps = {
  title: string
  description: string
  confirmLabel: string
  onConfirm: (formData: FormData) => void
  onCancel: () => void
  children?: ReactNode
}

// Show it only while it is needed: {isOpen && <ConfirmDialog ... />}
// Children can be fields, such as <Textarea name="reason" label="دلیل" required />.
// Their values arrive in onConfirm: formData.get('reason')
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Closing it before it leaves the page returns the focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onCancel={onCancel} className={styles.dialog}>
      <form action={onConfirm} className={styles.form}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.description}>{description}</p>
        </header>
        {children}
        <div className={styles.actions}>
          <Button type="submit" variant="danger">
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            انصراف
          </Button>
        </div>
      </form>
    </dialog>
  )
}
