import type { Address } from '@/shared/types/models'
import { toPersianDigits } from '@/shared/utils/digits'
import styles from './AddressInfo.module.css'

// Only spans, so it can also be inside a button.
export function AddressInfo({ address }: { address: Address }) {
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
