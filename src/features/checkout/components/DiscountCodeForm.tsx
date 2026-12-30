import { TicketPercent, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { useCheckDiscountCode } from '../api/useCheckout'
import { getErrorMessage } from '../utils/getErrorMessage'
import styles from './DiscountCodeForm.module.css'

type DiscountCodeFormProps = {
  code: string | null
  // Why the active code gives no discount now.
  problem: string | null
  onChange: (code: string | null) => void
}

export function DiscountCodeForm({ code, problem, onChange }: DiscountCodeFormProps) {
  const checkCode = useCheckDiscountCode()
  const [text, setText] = useState('')
  const group = useRef<HTMLDivElement>(null)

  function handleChange(newCode: string | null) {
    onChange(newCode)
    setText('')
    // The control that had the focus is gone.
    group.current?.focus()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!checkCode.isPending) checkCode.mutate(text, { onSuccess: handleChange })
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
              onClick={() => handleChange(null)}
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
              checkCode.reset()
            }}
            error={checkCode.error ? getErrorMessage(checkCode.error) : undefined}
          />
          <Button type="submit" variant="secondary" disabled={checkCode.isPending}>
            اعمال
          </Button>
        </form>
      )}
    </div>
  )
}
