import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck, Store, UserRound } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Input } from '@/shared/ui/Input'
import { Spinner } from '@/shared/ui/Spinner'
import { ApiError } from '@/shared/utils/ApiError'
import { useAuth } from '../api/useAuth'
import { useSignIn } from '../api/useSignIn'
import styles from './AuthForm.module.css'

const demos = [
  { role: 'customer', label: 'مشتری', Icon: UserRound },
  { role: 'seller', label: 'فروشنده', Icon: Store },
  { role: 'admin', label: 'مدیر', Icon: ShieldCheck },
] as const

export function AuthForm({ registering = false }: { registering?: boolean }) {
  const { user, isLoading } = useAuth()
  const signIn = useSignIn()
  const { state } = useLocation()
  const [email, setEmail] = useState<string>(state?.email ?? '')
  const form = useRef<HTMLFormElement>(null)
  const [visible, setVisible] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const busy = signIn.isPending

  if (isLoading) return <Spinner />
  if (user && !busy) return <Navigate to={state?.from ?? '/'} replace />

  function showError(error: Error) {
    const fields = error instanceof ApiError ? error.fieldErrors : {}
    setErrors(fields)
    const first = Object.keys(fields)[0]
    if (first) {
      const input = form.current?.elements.namedItem(first)
      if (input instanceof HTMLInputElement) input.focus()
    } else {
      setMessage(error instanceof ApiError ? error.message : 'درخواست انجام نشد. دوباره تلاش کنید.')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setMessage('')
    setErrors({})
    const data = new FormData(event.currentTarget)
    const input = { email: String(data.get('email')), password: String(data.get('password')) }
    signIn.mutate(registering ? { ...input, name: String(data.get('name')) } : input, {
      onError: showError,
    })
  }

  const action = registering ? 'ثبت‌نام' : 'ورود'
  const ToggleIcon = visible ? EyeOff : Eye
  return (
    <Card as="section" className={styles.panel}>
      <img src="/logomark/beloma-v9-rectangle.svg" alt="" width={40} height={40} />
      <h1>{registering ? 'ساخت حساب در بلوما' : 'ورود به بلوما'}</h1>
      <p className={styles.hint}>این فروشگاه آزمایشی است. از گذرواژهٔ واقعی استفاده نکنید.</p>
      <form
        ref={form}
        noValidate
        onSubmit={submit}
        aria-busy={busy}
        onChange={(event) => {
          const input = event.target
          if (input instanceof HTMLInputElement && errors[input.name])
            setErrors({ ...errors, [input.name]: '' })
          setMessage('')
        }}
      >
        {registering && (
          <Input
            required
            name="name"
            label="نام و نام خانوادگی"
            icon={<UserRound size={18} aria-hidden="true" />}
            autoComplete="name"
            error={errors.name}
            readOnly={busy}
          />
        )}
        <Input
          required
          type="email"
          name="email"
          label="ایمیل"
          icon={<Mail size={18} aria-hidden="true" />}
          dir="ltr"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
          readOnly={busy}
        />
        <Input
          required
          type={visible ? 'text' : 'password'}
          name="password"
          label="گذرواژه"
          icon={<Lock size={18} aria-hidden="true" />}
          action={
            <button
              type="button"
              className={styles.toggle}
              aria-label={visible ? 'پنهان کردن گذرواژه' : 'نمایش گذرواژه'}
              // Keeps the cursor in the field.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setVisible(!visible)}
            >
              <ToggleIcon size={18} aria-hidden="true" />
            </button>
          }
          dir="ltr"
          className={styles.password}
          autoComplete={registering ? 'new-password' : 'current-password'}
          placeholder={registering ? 'حداقل ۸ نویسه' : undefined}
          error={errors.password}
          readOnly={busy}
        />
        {!registering && (
          <Link
            className={styles.recovery}
            to="/forgot-password"
            state={{ email: email.trim(), from: state?.from }}
          >
            گذرواژه را فراموش کرده‌ام
          </Link>
        )}
        {message && <Alert variant="danger">{message}</Alert>}
        <Button type="submit" disabled={busy}>
          {busy ? 'در حال بررسی…' : action}
          <ArrowLeft size={18} aria-hidden="true" />
        </Button>
      </form>
      <p className={styles.switchMode}>
        {registering ? 'قبلاً ثبت‌نام کرده‌اید؟' : 'حساب ندارید؟'}{' '}
        <Link
          to={registering ? '/login' : '/register'}
          state={{ from: state?.from, email: email.trim() }}
        >
          {registering ? (email.trim() ? 'ورود با این ایمیل' : 'ورود') : 'ثبت‌نام'}
        </Link>
      </p>
      {!registering && (
        <div className={styles.demos}>
          <p>ورود با حساب‌های نمونه</p>
          {demos.map(({ role, label, Icon }) => (
            <Button
              key={role}
              variant="secondary"
              aria-label={`ورود با حساب ${label}`}
              disabled={busy}
              onClick={() => {
                setMessage('')
                setErrors({})
                signIn.mutate({ demo: role }, { onError: showError })
              }}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Button>
          ))}
        </div>
      )}
    </Card>
  )
}
