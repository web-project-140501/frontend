import { useState, type FormEvent } from 'react'
import {
  packageStatusLabels,
  paymentStatusLabels,
  type PackageStatus,
  type PaymentStatus,
} from '@/shared/types/statuses'
import { Alert } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Dialog } from '@/shared/ui/Dialog'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { Textarea } from '@/shared/ui/Textarea'
import { Timeline, type TimelineItem } from '@/shared/ui/Timeline'
import { Toman } from '@/shared/ui/Toman'
import { toPersianDigits } from '@/shared/utils/digits'
import type { SellerPackageItem, UpdateSellerPackageStatusInput } from '../api/sellerOrdersApi'
import { formatJalaliDate, formatJalaliDateTime } from '../utils/formatDate'
import styles from './PackageDetailsDialog.module.css'

export const packageBadgeVariant = {
  pending: 'warning',
  preparing: 'accent',
  shipped: 'accent',
  delivered: 'success',
  cancelled: 'danger',
} as const satisfies Record<PackageStatus, 'warning' | 'accent' | 'success' | 'danger'>

export const paymentBadgeVariant = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
} as const satisfies Record<PaymentStatus, 'warning' | 'success' | 'danger'>

type PackageDetailsDialogProps = {
  item: SellerPackageItem
  isPending: boolean
  error?: string
  onUpdateStatus: (input: UpdateSellerPackageStatusInput) => void
  onClose: () => void
}

export function PackageDetailsDialog({
  item,
  isPending,
  error,
  onUpdateStatus,
  onClose,
}: PackageDetailsDialogProps) {
  const { package: pkg } = item
  const [selectedStatus, setSelectedStatus] = useState<PackageStatus>(
    item.allowed_next_statuses[0] ?? pkg.status,
  )
  const [note, setNote] = useState('')
  const [trackingCode, setTrackingCode] = useState(pkg.tracking_code ?? '')
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [prevStatus, setPrevStatus] = useState(pkg.status)

  if (pkg.status !== prevStatus) {
    setPrevStatus(pkg.status)
    setNote('')
    setTrackingCode(pkg.tracking_code ?? '')
  }

  // Keep the chosen status valid if the item's allowed transitions change after a save.
  const activeStatus = item.allowed_next_statuses.includes(selectedStatus)
    ? selectedStatus
    : (item.allowed_next_statuses[0] ?? pkg.status)

  const orderNumber = toPersianDigits(item.order_number)

  const timelineItems: TimelineItem[] = pkg.history.map((entry, index) => {
    const isLast = index === pkg.history.length - 1
    const status = entry.status === 'cancelled' ? 'error' : isLast ? 'current' : 'done'

    return {
      id: `${entry.status}-${entry.changed_at}-${index}`,
      title: packageStatusLabels[entry.status],
      date: formatJalaliDateTime(entry.changed_at),
      description: `${entry.changed_by} — ${entry.note}`,
      status,
    }
  })

  function submitStatus() {
    onUpdateStatus({
      order_id: item.order_id,
      package_id: pkg.id,
      status: activeStatus,
      note,
      tracking_code: activeStatus === 'shipped' ? trackingCode : undefined,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (activeStatus === 'cancelled') {
      setConfirmingCancel(true)
      return
    }
    submitStatus()
  }

  if (confirmingCancel) {
    return (
      <ConfirmDialog
        title="لغو بسته"
        description={`آیا از لغو بستهٔ سفارش ${orderNumber} مطمئن هستید؟ این تغییر قابل بازگشت نیست.`}
        confirmLabel={isPending ? 'در حال ثبت...' : 'لغو بسته'}
        onConfirm={() => {
          setConfirmingCancel(false)
          submitStatus()
        }}
        onCancel={() => setConfirmingCancel(false)}
      />
    )
  }

  return (
    <Dialog
      title={`بستهٔ سفارش ${orderNumber}`}
      description={`ثبت‌شده در ${formatJalaliDate(item.order_created_at)}`}
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          بستن
        </Button>
      }
    >
      <div className={styles.content}>
        <div className={styles.statusBar}>
          <Badge variant={packageBadgeVariant[pkg.status]}>{packageStatusLabels[pkg.status]}</Badge>
          <Badge variant={paymentBadgeVariant[item.payment_status]}>
            {paymentStatusLabels[item.payment_status]}
          </Badge>
        </div>

        <section aria-labelledby="package-shipping-title" className={styles.section}>
          <h3 id="package-shipping-title" className={styles.sectionTitle}>
            اطلاعات ارسال
          </h3>
          <dl className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>گیرنده</dt>
              <dd className={styles.infoValue}>{item.shipping_address.receiver_name}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>شماره تماس</dt>
              <dd dir="ltr" className={styles.infoValue}>
                {toPersianDigits(item.shipping_address.phone)}
              </dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>روش ارسال</dt>
              <dd className={styles.infoValue}>{pkg.shipping_method}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>کد رهگیری</dt>
              <dd dir="ltr" className={styles.infoValue}>
                {pkg.tracking_code ? toPersianDigits(pkg.tracking_code) : 'ثبت نشده'}
              </dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>نشانی</dt>
              <dd className={styles.infoValue}>
                {item.shipping_address.province}، {item.shipping_address.city}،{' '}
                {item.shipping_address.street}
              </dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>کد پستی</dt>
              <dd dir="ltr" className={styles.infoValue}>
                {toPersianDigits(item.shipping_address.postal_code)}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="package-items-title" className={styles.section}>
          <h3 id="package-items-title" className={styles.sectionTitle}>
            اقلام بسته ({item.units_count.toLocaleString('fa-IR')} عدد)
          </h3>
          <ul className={styles.itemsList}>
            {pkg.items.map((orderItem) => (
              <li key={orderItem.id} className={styles.itemRow}>
                <div className={styles.itemMeta}>
                  <span className={styles.itemTitle}>{orderItem.title}</span>
                  <span className={styles.itemVariant}>{orderItem.variant_name}</span>
                </div>
                <div className={styles.itemPrice}>
                  <Toman amount={orderItem.price * orderItem.quantity} />
                  <span className={styles.itemQty}>
                    {orderItem.quantity.toLocaleString('fa-IR')} عدد ×{' '}
                    {orderItem.price.toLocaleString('fa-IR')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>جمع کالاهای این بسته</span>
            <Toman amount={item.items_total} />
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>هزینهٔ ارسال بسته</span>
            <Toman amount={pkg.shipping_cost} />
          </div>
        </section>

        <section aria-labelledby="package-update-title" className={styles.section}>
          <h3 id="package-update-title" className={styles.sectionTitle}>
            تغییر وضعیت بسته
          </h3>

          {item.payment_status !== 'paid' ? (
            <Alert variant="warning">
              این سفارش هنوز پرداخت نشده است و امکان تغییر وضعیت بسته وجود ندارد.
            </Alert>
          ) : item.allowed_next_statuses.length === 0 ? (
            <p className={styles.finalNote}>
              این بسته در وضعیت نهایی «{packageStatusLabels[pkg.status]}» قرار دارد و قابل تغییر
              نیست.
            </p>
          ) : (
            <form key={pkg.status} onSubmit={handleSubmit} className={styles.form}>
              {error && <Alert variant="danger">{error}</Alert>}

              <Select
                label="وضعیت جدید"
                value={activeStatus}
                onChange={(event) => setSelectedStatus(event.target.value as PackageStatus)}
                disabled={isPending}
              >
                {item.allowed_next_statuses.map((status) => (
                  <option key={status} value={status}>
                    {packageStatusLabels[status]}
                  </option>
                ))}
              </Select>

              {activeStatus === 'shipped' && (
                <Input
                  label="کد رهگیری (اختیاری)"
                  value={trackingCode}
                  onChange={(event) => setTrackingCode(event.target.value)}
                  placeholder="مثلاً ۱۱۰۰۲۲۰۰۳۳۴۴"
                  dir="ltr"
                  disabled={isPending}
                />
              )}

              <Textarea
                label="توضیح وضعیت (اختیاری)"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="اگر خالی بماند، توضیح پیش‌فرض وضعیت ثبت می‌شود."
                rows={2}
                disabled={isPending}
              />

              <div>
                <Button
                  type="submit"
                  variant={activeStatus === 'cancelled' ? 'danger' : 'primary'}
                  disabled={isPending}
                >
                  {isPending ? 'در حال ثبت...' : 'ثبت وضعیت جدید'}
                </Button>
              </div>
            </form>
          )}
        </section>

        <section aria-labelledby="package-history-title" className={styles.section}>
          <h3 id="package-history-title" className={styles.sectionTitle}>
            تاریخچهٔ تغییر وضعیت
          </h3>
          <Timeline items={timelineItems} label="تاریخچهٔ وضعیت بسته" />
        </section>
      </div>
    </Dialog>
  )
}
