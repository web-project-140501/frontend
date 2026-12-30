import { ChevronLeft, CircleCheck, MapPin, Plus } from 'lucide-react'
import { useState } from 'react'
import { useAddresses } from '@/features/account/api/useAddresses'
import { AddressForm } from '@/features/account/components/AddressForm'
import type { Address } from '@/shared/types/models'
import { Button } from '@/shared/ui/Button'
import { Dialog } from '@/shared/ui/Dialog'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { toPersianDigits } from '@/shared/utils/digits'
import styles from './AddressPicker.module.css'

const formId = 'checkout-address'

type AddressPickerProps = {
  address: Address | null
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onSelect: (addressId: string) => void
}

function AddressInfo({ address }: { address: Address }) {
  return (
    <span className={styles.info}>
      <strong>{address.title}</strong>
      <span>
        {address.province}، {address.city}، {address.street}
      </span>
      <span className={styles.receiver}>
        {address.receiver_name}، <bdi>{toPersianDigits(address.phone)}</bdi>
      </span>
    </span>
  )
}

// A button with the chosen address. It opens the list of addresses, where a new one can be added.
export function AddressPicker({ address, isOpen, onOpenChange, onSelect }: AddressPickerProps) {
  return (
    <div className={styles.picker}>
      <h2 id="address-title">نشانی</h2>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-describedby="address-title"
        onClick={() => onOpenChange(true)}
        className={styles.address}
      >
        <MapPin size={20} aria-hidden="true" className={styles.icon} />
        {address ? (
          <AddressInfo address={address} />
        ) : (
          <span className={styles.info}>
            <strong>افزودن نشانی</strong>
            <span>هنوز نشانی ندارید.</span>
          </span>
        )}
        <ChevronLeft size={18} aria-hidden="true" />
      </button>

      {isOpen && (
        <AddressDialog
          selectedId={address?.id}
          onClose={() => onOpenChange(false)}
          onSelect={(addressId) => {
            onOpenChange(false)
            onSelect(addressId)
          }}
        />
      )}
    </div>
  )
}

type AddressDialogProps = {
  selectedId?: string
  onClose: () => void
  onSelect: (addressId: string) => void
}

function AddressDialog({ selectedId, onClose, onSelect }: AddressDialogProps) {
  const { data: addresses, isError, refetch } = useAddresses()
  // Without a selected address the user has none yet.
  const [isAdding, setIsAdding] = useState(!selectedId)

  if (isAdding) {
    return (
      <Dialog
        title="نشانی تازه"
        size="lg"
        onClose={onClose}
        footer={
          <>
            <Button type="submit" form={formId}>
              ذخیره و انتخاب
            </Button>
            {selectedId && (
              <Button variant="secondary" onClick={() => setIsAdding(false)}>
                بازگشت به فهرست
              </Button>
            )}
          </>
        }
      >
        <AddressForm id={formId} onSaved={({ id }) => onSelect(id)} />
      </Dialog>
    )
  }

  return (
    <Dialog
      title="انتخاب نشانی"
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={() => setIsAdding(true)}>
          <Plus size={18} aria-hidden="true" />
          افزودن نشانی
        </Button>
      }
    >
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !addresses ? (
        <Spinner />
      ) : (
        <ul className={styles.list}>
          {addresses.map((address) => {
            const isSelected = address.id === selectedId
            return (
              <li key={address.id}>
                <button
                  type="button"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onSelect(address.id)}
                  className={styles.address}
                >
                  <MapPin size={20} aria-hidden="true" className={styles.icon} />
                  <AddressInfo address={address} />
                  {isSelected && (
                    <CircleCheck size={20} aria-hidden="true" className={styles.icon} />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Dialog>
  )
}
