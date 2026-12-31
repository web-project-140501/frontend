import { ArrowLeft, KeyRound, Mail, MailCheck } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { Input } from '@/shared/ui/Input'
import { ApiError } from '@/shared/utils/ApiError'
import { usePasswordReset } from './api/usePasswordReset'
import styles from './components/AuthForm.module.css'

export function ForgotPasswordPage() {
  const { state } = useLocation()
  const [email, setEmail] = useState<string>(state?.email ?? '')
  const { mutate, isPending, isSuccess, error, reset } = usePasswordReset()
  const field = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const message = error instanceof ApiError ? error.fieldErrors.email : undefined
  const loginState = { email: email.trim(), from: state?.from }
  const Icon = isSuccess ? MailCheck : KeyRound

  useEffect(() => {
    if (isSuccess) title.current?.focus()
    else field.current?.focus()
  }, [isSuccess])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isPending) mutate(email.trim(), { onError: () => field.current?.focus() })
  }

  return (
    <Card as="section" className={styles.panel}>
      <div className={styles.recoveryIcon}>
        <Icon size={24} aria-hidden="true" />
      </div>
      <h1 ref={title} tabIndex={-1}>
        {isSuccess ? 'درخواست بازیابی ثبت شد' : 'بازیابی گذرواژه'}
      </h1>
      {isSuccess ? (
        <div className={styles.confirmation}>
          <p role="status">
            اگر با این ایمیل حسابی دارید، لینک بازیابی به همین نشانی ارسال می‌شود.
          </p>
          <bdi dir="ltr">{email.trim()}</bdi>
          <p>در نسخهٔ آزمایشی ایمیلی ارسال نمی‌شود.</p>
          <ButtonLink to="/login" state={loginState} className={styles.returnAction}>
            بازگشت به ورود <ArrowLeft size={18} aria-hidden="true" />
          </ButtonLink>
          <button type="button" className={styles.editEmail} onClick={reset}>
            ویرایش ایمیل
          </button>
        </div>
      ) : (
        <>
          <p className={styles.hint}>ایمیلی را که با آن ثبت‌نام کرده‌اید وارد کنید.</p>
          <form onSubmit={submit} noValidate aria-busy={isPending}>
            <Input
              ref={field}
              label="ایمیل"
              type="email"
              name="email"
              placeholder="name@example.com"
              icon={<Mail size={18} aria-hidden="true" />}
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              readOnly={isPending}
              onChange={(event) => {
                if (error) reset()
                setEmail(event.target.value)
              }}
              error={message}
            />
            {error && !message && (
              <Alert variant="danger">درخواست ثبت نشد. دوباره تلاش کنید.</Alert>
            )}
            <Button type="submit" disabled={isPending}>
              {isPending ? 'در حال بررسی…' : 'ثبت درخواست بازیابی'}
              <ArrowLeft size={18} aria-hidden="true" />
            </Button>
          </form>
        </>
      )}
      {!isSuccess && (
        <p className={styles.switchMode}>
          <Link to="/login" state={loginState}>
            بازگشت به ورود
          </Link>
        </p>
      )}
    </Card>
  )
}
