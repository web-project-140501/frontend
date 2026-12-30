import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import type { Address } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Dialog } from '@/shared/ui/Dialog'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/utils/ApiError'
import { useAddresses, useDeleteAddress } from './api/useAddresses'
import { AddressForm } from './components/AddressForm'
import { AddressInfo } from './components/AddressInfo'
import styles from './AddressesPage.module.css'

const formId = 'address-form'

export function AddressesPage() {
  const { data: addresses, isError, refetch } = useAddresses()
  const deleteAddress = useDeleteAddress()
  const { toast } = useToast()
  const [editing, setEditing] = useState<Address | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Address | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (!addresses) return <Spinner />

  function handleDelete({ id, title }: Address) {
    setDeleting(null)
    deleteAddress.mutate(id, {
      onSuccess: () => {
        toast({ variant: 'success', description: `نشانی «${title}» حذف شد.` })
        // The button that had the focus is gone.
        heading.current?.focus()
      },
      onError: (error) =>
        toast({
          variant: 'danger',
          description: error instanceof ApiError ? error.message : 'نشانی حذف نشد.',
        }),
    })
  }

  return (
    <Card className={styles.page}>
      <Link to="/account" className={styles.back}>
        بازگشت به حساب من
      </Link>
      <div className={styles.header}>
        <h1 ref={heading} tabIndex={-1}>
          نشانی‌ها
        </h1>
        <Button onClick={() => setEditing('new')}>
          <Plus size={18} aria-hidden="true" />
          افزودن نشانی
        </Button>
      </div>

      {addresses.length === 0 ? (
        <p className={styles.empty}>هنوز نشانی ندارید. یکی اضافه کنید تا خرید سریع‌تر شود.</p>
      ) : (
        <ul className={styles.list}>
          {addresses.map((address) => (
            <li key={address.id}>
              <MapPin size={20} aria-hidden="true" className={styles.icon} />
              <AddressInfo address={address} />
              <button
                type="button"
                aria-label={`ویرایش ${address.title}`}
                onClick={() => setEditing(address)}
                className={styles.action}
              >
                <Pencil size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`حذف ${address.title}`}
                onClick={() => setDeleting(address)}
                className={styles.action}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Dialog
          title={editing === 'new' ? 'نشانی تازه' : 'ویرایش نشانی'}
          size="lg"
          onClose={() => setEditing(null)}
          footer={
            <Button type="submit" form={formId}>
              ذخیره
            </Button>
          }
        >
          <AddressForm
            id={formId}
            address={editing === 'new' ? undefined : editing}
            onSaved={() => {
              setEditing(null)
              toast({ variant: 'success', description: 'نشانی ذخیره شد.' })
            }}
          />
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title="حذف نشانی"
          description={`نشانی «${deleting.title}» حذف شود؟ سفارش‌های قبلی تغییر نمی‌کنند.`}
          confirmLabel="حذف"
          onConfirm={() => handleDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Card>
  )
}
