import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/Button'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Dialog } from '@/shared/ui/Dialog'
import { Textarea } from '@/shared/ui/Textarea'
import styles from './AdminReasonDialog.module.css'

type AdminReasonDialogProps = {
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  reasonLabel?: string
  reasonPlaceholder?: string
  isPending?: boolean
  error?: string
  onConfirm: (reason: string) => void
  onCancel: () => void
}

const emptyReasonMessage = 'برای ثبت این تغییر در تاریخچه، نوشتن یک دلیل کوتاه لازم است.'

export function AdminReasonDialog({
  title,
  description,
  confirmLabel,
  destructive = false,
  reasonLabel = 'دلیل تغییر',
  reasonPlaceholder = 'دلیل کوتاه این تغییر را بنویسید...',
  isPending = false,
  error,
  onConfirm,
  onCancel,
}: AdminReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [localError, setLocalError] = useState<string | undefined>()
  const shownError = localError ?? error

  function submitReason(rawReason: string) {
    const trimmed = rawReason.trim()
    if (!trimmed) {
      setLocalError(emptyReasonMessage)
      return
    }
    setLocalError(undefined)
    onConfirm(trimmed)
  }

  function handleConfirmDialog(formData: FormData) {
    submitReason(String(formData.get('reason') ?? ''))
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitReason(reason)
  }

  const textarea = (
    <Textarea
      name="reason"
      label={reasonLabel}
      placeholder={reasonPlaceholder}
      value={reason}
      onChange={(event) => {
        setReason(event.target.value)
        if (localError) setLocalError(undefined)
      }}
      error={shownError}
      disabled={isPending}
    />
  )

  if (destructive) {
    return (
      <ConfirmDialog
        title={title}
        description={description}
        confirmLabel={isPending ? 'در حال ثبت...' : confirmLabel}
        onConfirm={handleConfirmDialog}
        onCancel={onCancel}
      >
        {textarea}
      </ConfirmDialog>
    )
  }

  return (
    <Dialog title={title} description={description} onClose={onCancel} size="sm">
      <form onSubmit={handleFormSubmit} noValidate className={styles.form}>
        {textarea}
        <div className={styles.actions}>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'در حال ثبت...' : confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            انصراف
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
