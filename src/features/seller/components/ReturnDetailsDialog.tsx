import { returnStatusLabels, type ReturnStatus } from '@/shared/types/statuses'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { Dialog } from '@/shared/ui/Dialog'
import { Timeline, type TimelineItem } from '@/shared/ui/Timeline'
import { Toman } from '@/shared/ui/Toman'
import { toPersianDigits } from '@/shared/utils/digits'
import type { SellerReturnItem } from '../api/sellerOrdersApi'
import { formatJalaliDate, formatJalaliDateTime } from '../utils/formatDate'
import styles from './ReturnDetailsDialog.module.css'

export const returnBadgeVariant = {
  requested: 'warning',
  approved: 'accent',
  rejected: 'danger',
  refunded: 'success',
} as const satisfies Record<ReturnStatus, 'warning' | 'accent' | 'danger' | 'success'>

type ReturnDetailsDialogProps = {
  item: SellerReturnItem
  onClose: () => void
}

export function ReturnDetailsDialog({ item, onClose }: ReturnDetailsDialogProps) {
  const orderNumber = toPersianDigits(item.order_number)

  const timelineItems: TimelineItem[] = item.history.map((entry, index) => {
    const isLast = index === item.history.length - 1
    const status = entry.status === 'rejected' ? 'error' : isLast ? 'current' : 'done'

    return {
      id: `${entry.status}-${entry.changed_at}-${index}`,
      title: returnStatusLabels[entry.status],
      date: formatJalaliDateTime(entry.changed_at),
      description: `${entry.changed_by} — ${entry.note}`,
      status,
    }
  })

  return (
    <Dialog
      title={`درخواست مرجوعی سفارش ${orderNumber}`}
      description={`ثبت‌شده در ${formatJalaliDate(item.created_at)}`}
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
          <Badge variant={returnBadgeVariant[item.status]}>{returnStatusLabels[item.status]}</Badge>
        </div>

        <section aria-labelledby="return-item-title" className={styles.section}>
          <h3 id="return-item-title" className={styles.sectionTitle}>
            اطلاعات کالا و درخواست
          </h3>
          <dl className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>کالا</dt>
              <dd className={styles.infoValue}>{item.product_title}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>گونه</dt>
              <dd className={styles.infoValue}>{item.variant_name}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>تعداد</dt>
              <dd className={styles.infoValue}>{item.item_quantity.toLocaleString('fa-IR')} عدد</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>مبلغ قلم</dt>
              <dd className={styles.infoValue}>
                <Toman amount={item.item_price * item.item_quantity} />
              </dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>مشتری</dt>
              <dd className={styles.infoValue}>{item.customer_name}</dd>
            </div>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>دلیل درخواست</dt>
              <dd className={styles.infoValue}>{item.reason}</dd>
            </div>
          </dl>
          {item.description && <p className={styles.description}>{item.description}</p>}
        </section>

        {item.images.length > 0 && (
          <section aria-labelledby="return-images-title" className={styles.section}>
            <h3 id="return-images-title" className={styles.sectionTitle}>
              تصویرهای ضمیمه
            </h3>
            <ul className={styles.images}>
              {item.images.map((src, index) => (
                <li key={`${item.id}-image-${index}`}>
                  <img
                    src={src}
                    alt={`تصویر ${(index + 1).toLocaleString('fa-IR')} مرجوعی`}
                    width={80}
                    height={80}
                    className={styles.image}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="return-history-title" className={styles.section}>
          <h3 id="return-history-title" className={styles.sectionTitle}>
            تاریخچهٔ وضعیت مرجوعی
          </h3>
          <Timeline items={timelineItems} label="تاریخچهٔ وضعیت مرجوعی" />
        </section>
      </div>
    </Dialog>
  )
}
