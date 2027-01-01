import { Eye } from 'lucide-react'
import { useState } from 'react'
import { returnStatusLabels, type ReturnStatus } from '@/shared/types/statuses'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { Toman } from '@/shared/ui/Toman'
import { toPersianDigits } from '@/shared/utils/digits'
import type { SellerReturnItem } from './api/sellerOrdersApi'
import { useSellerReturns } from './api/useSellerOrders'
import { ReturnDetailsDialog } from './components/ReturnDetailsDialog'
import { SellerLayout } from './components/SellerLayout'
import { formatJalaliDate } from './utils/formatDate'
import { returnBadgeVariant } from './utils/statusBadges'
import styles from './SellerReturnsPage.module.css'

const pageSize = 10

export function SellerReturnsPage() {
  const [statusFilter, setStatusFilter] = useState<ReturnStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [selectedReturn, setSelectedReturn] = useState<SellerReturnItem | null>(null)

  const returnsQuery = useSellerReturns({
    status: statusFilter,
    page,
    page_size: pageSize,
  })

  if (returnsQuery.isPending) {
    return (
      <SellerLayout>
        <Spinner />
      </SellerLayout>
    )
  }

  if (returnsQuery.isError) {
    return (
      <SellerLayout>
        <ErrorState onRetry={() => returnsQuery.refetch()} />
      </SellerLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(returnsQuery.data.count / pageSize))

  return (
    <SellerLayout>
      <section aria-labelledby="seller-returns-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="seller-returns-title" className={styles.title}>
              مرجوعی‌های فروشگاه
            </h1>
            <p className={styles.description}>
              وضعیت درخواست‌های بازگشت مربوط به کالاهای فروشگاه شما در این بخش نمایش داده می‌شود.
            </p>
          </div>

          <div className={styles.filter}>
            <Select
              label="وضعیت مرجوعی"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as ReturnStatus | 'all')
                setPage(1)
              }}
            >
              <option value="all">همه</option>
              {(Object.keys(returnStatusLabels) as ReturnStatus[]).map((status) => (
                <option key={status} value={status}>
                  {returnStatusLabels[status]}
                </option>
              ))}
            </Select>
          </div>
        </header>

        {returnsQuery.data.count === 0 ? (
          <EmptyState
            title="درخواست مرجوعی پیدا نشد"
            description={
              statusFilter === 'all'
                ? 'در حال حاضر هیچ درخواست بازگشتی برای کالاهای فروشگاه شما ثبت نشده است.'
                : 'درخواست بازگشتی با وضعیت انتخاب‌شده وجود ندارد.'
            }
          />
        ) : (
          <>
            <Table
              label="فهرست مرجوعی‌های فروشنده"
              headers={['شماره سفارش', 'کالا', 'دلیل', 'مبلغ قلم', 'تاریخ ثبت', 'وضعیت', 'عملیات']}
            >
              {returnsQuery.data.results.map((request) => {
                const orderNumber = toPersianDigits(request.order_number)

                return (
                  <tr key={request.id}>
                    <td className={styles.orderNumber}>{orderNumber}</td>
                    <td>
                      <div className={styles.itemCell}>
                        <span className={styles.productTitle}>{request.product_title}</span>
                        <span className={styles.variantName}>{request.variant_name}</span>
                      </div>
                    </td>
                    <td>{request.reason}</td>
                    <td className={styles.nowrap}>
                      <Toman amount={request.item_price * request.item_quantity} />
                    </td>
                    <td className={styles.nowrap}>{formatJalaliDate(request.created_at)}</td>
                    <td className={styles.nowrap}>
                      <Badge variant={returnBadgeVariant[request.status]}>
                        {returnStatusLabels[request.status]}
                      </Badge>
                    </td>
                    <td className={styles.nowrap}>
                      <Button
                        variant="secondary"
                        aria-label={`مشاهده مرجوعی ${request.product_title} سفارش ${orderNumber}`}
                        onClick={() => setSelectedReturn(request)}
                        className={styles.actionButton}
                      >
                        <Eye size={16} aria-hidden="true" />
                        مشاهده جزئیات
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </Table>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی مرجوعی‌های فروشنده"
            />
          </>
        )}
      </section>

      {selectedReturn && (
        <ReturnDetailsDialog item={selectedReturn} onClose={() => setSelectedReturn(null)} />
      )}
    </SellerLayout>
  )
}
