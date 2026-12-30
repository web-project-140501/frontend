import { useState, type FormEvent } from 'react'
import type { User } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/utils/ApiError'
import { useUpdateProfile } from '../api/useUpdateProfile'
import styles from './ProfileForm.module.css'

export function ProfileForm({ user }: { user: User }) {
  const updateProfile = useUpdateProfile()
  const { toast } = useToast()
  const [name, setName] = useState(user.name)
  const { error } = updateProfile

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (updateProfile.isPending) return
    updateProfile.mutate(
      { name },
      { onSuccess: () => toast({ variant: 'success', description: 'تغییرها ذخیره شد.' }) },
    )
  }

  return (
    <form noValidate aria-label="مشخصات" onSubmit={handleSubmit} className={styles.form}>
      <Input
        required
        label="نام و نام خانوادگی"
        autoComplete="name"
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          updateProfile.reset()
        }}
        error={
          error instanceof ApiError
            ? (error.fieldErrors.name ?? error.message)
            : error
              ? 'تغییرها ذخیره نشد. دوباره تلاش کنید.'
              : undefined
        }
      />
      <Input disabled label="ایمیل، قابل تغییر نیست" dir="ltr" value={user.email} />
      <Button
        type="submit"
        disabled={updateProfile.isPending || name.trim() === user.name}
        className={styles.save}
      >
        ذخیره
      </Button>
    </form>
  )
}
