import { useRef, useState, type FormEvent } from 'react'
import type { Address } from '@/shared/types/models'
import { Alert } from '@/shared/ui/Alert'
import { Input } from '@/shared/ui/Input'
import { Textarea } from '@/shared/ui/Textarea'
import { ApiError } from '@/shared/utils/ApiError'
import { useSaveAddress } from '../api/useAddresses'
import styles from './AddressForm.module.css'

type AddressFormProps = {
  // The page has the submit button, with this id in its `form`.
  id: string
  // The address to edit. Without it the form adds a new one.
  address?: Address
  onSaved: (address: Address) => void
}

export function AddressForm({ id, address, onSaved }: AddressFormProps) {
  const saveAddress = useSaveAddress()
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  function showError(error: Error) {
    const fields = error instanceof ApiError ? error.fieldErrors : {}
    setErrors(fields)
    const first = form.current?.elements.namedItem(Object.keys(fields)[0] ?? '')
    if (first instanceof HTMLElement) first.focus()
    else
      setMessage(error instanceof ApiError ? error.message : 'نشانی ذخیره نشد. دوباره تلاش کنید.')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saveAddress.isPending) return
    setErrors({})
    setMessage('')
    const data = new FormData(event.currentTarget)
    const read = (name: string) => String(data.get(name))
    const input = {
      title: read('title'),
      receiver_name: read('receiver_name'),
      phone: read('phone'),
      province: read('province'),
      city: read('city'),
      street: read('street'),
      postal_code: read('postal_code'),
    }
    saveAddress.mutate(
      { addressId: address?.id, input },
      { onSuccess: onSaved, onError: showError },
    )
  }

  return (
    <form
      ref={form}
      id={id}
      noValidate
      aria-label={address ? 'ویرایش نشانی' : 'نشانی تازه'}
      onSubmit={handleSubmit}
      onChange={(event) => {
        const { name } = event.target as unknown as HTMLInputElement
        if (errors[name]) setErrors({ ...errors, [name]: '' })
      }}
      className={styles.form}
    >
      <Input
        required
        autoFocus
        name="title"
        label="نام نشانی، مثل خانه"
        defaultValue={address?.title}
        error={errors.title}
      />
      <Input
        required
        name="receiver_name"
        defaultValue={address?.receiver_name}
        label="نام گیرنده"
        autoComplete="name"
        error={errors.receiver_name}
      />
      <Input
        required
        type="tel"
        name="phone"
        defaultValue={address?.phone}
        label="موبایل گیرنده"
        dir="ltr"
        autoComplete="tel-national"
        error={errors.phone}
      />
      <Input
        required
        name="postal_code"
        defaultValue={address?.postal_code}
        label="کد پستی"
        dir="ltr"
        inputMode="numeric"
        autoComplete="postal-code"
        error={errors.postal_code}
      />
      <Input
        required
        name="province"
        defaultValue={address?.province}
        label="استان"
        autoComplete="address-level1"
        error={errors.province}
      />
      <Input
        required
        name="city"
        label="شهر"
        defaultValue={address?.city}
        autoComplete="address-level2"
        error={errors.city}
      />
      <div className={styles.wide}>
        <Textarea
          required
          name="street"
          defaultValue={address?.street}
          label="خیابان، کوچه، پلاک و واحد"
          rows={2}
          autoComplete="street-address"
          error={errors.street}
        />
      </div>
      {message && (
        <Alert variant="danger" className={styles.wide}>
          {message}
        </Alert>
      )}
    </form>
  )
}
