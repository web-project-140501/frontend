import { TicketPercent, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { getErrorMessage } from '../utils/getErrorMessage'
import styles from './DiscountCodeForm.module.css'

type DiscountCodeFormProps = {
  code: string | null
  problem: string | null
  error: Error | null
  isBusy: boolean
  onApply: (text: string, onDone: () => void) => void
  onRemove: (onDone: () => void) => void
  // The user is typing again, so the old error is gone.
  onType: () => void
}

export function DiscountCodeForm({
  code,
  problem,
  error,
  isBusy,
  onApply,
  onRemove,
  onType,
}: DiscountCodeFormProps) {
  const [text, setText] = useState('')
  const group = useRef<HTMLDivElement>(null)

  // The control that had the focus is gone after both actions.
  function handleDone() {
    setText('')
    group.current?.focus()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isBusy) onApply(text, handleDone)
  }

  return (
    <div ref={group} role="group" aria-label="کد تخفیف" tabIndex={-1} className={styles.group}>
      {code ? (
        <>
          <div className={styles.applied}>
            <TicketPercent size={18} aria-hidden="true" />
            <bdi className={styles.code}>{code}</bdi>
            <button
              type="button"
              aria-label={`حذف کد ${code}`}
              disabled={isBusy}
              onClick={() => onRemove(handleDone)}
              className={styles.remove}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {problem && (
            <p role="alert" className={styles.problem}>
              تخفیف حساب نشد. {problem}
            </p>
          )}
        </>
      ) : (
        <form noValidate onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="کد تخفیف"
            dir="ltr"
            autoComplete="off"
            autoCapitalize="characters"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              onType()
            }}
            error={error ? getErrorMessage(error) : undefined}
          />
          <Button type="submit" variant="secondary" disabled={isBusy}>
            اعمال
          </Button>
        </form>
      )}
    </div>
  )
}
