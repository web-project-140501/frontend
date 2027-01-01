import { Eye } from 'lucide-react'
import { useState } from 'react'
import {
  packageStatusLabels,
  paymentStatusLabels,
  type PackageStatus,
} from '@/shared/types/statuses'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { Toman } from '@/shared/ui/Toman'
import { useToast } from '@/shared/ui/useToast'
import { toPersianDigits } from '@/shared/utils/digits'
import type { SellerPackageItem, UpdateSellerPackageStatusInput } from './api/sellerOrdersApi'
import { useSellerOrders, useUpdateSellerPackageStatus } from './api/useSellerOrders'
import {
  packageBadgeVariant,
  PackageDetailsDialog,
  paymentBadgeVariant,
} from './components/PackageDetailsDialog'
import { SellerLayout } from './components/SellerLayout'
import { formatJalaliDate } from './utils/formatDate'
import styles from './SellerOrdersPage.module.css'

const pageSize = 10

function summarizeItems(item: SellerPackageItem): string {
  const [first] = item.package.items
  if (!first) return '—'
  const extraCount = item.package.items.length - 1
  return extraCount > 0
    ? `${first.title} و ${extraCount.toLocaleString('fa-IR')} قلم دیگر`
    : first.title
}

export function SellerOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<PackageStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [selectedItem, setSelectedItem] = useState<SellerPackageItem | null>(null)
  const { toast } = useToast()

  const ordersQuery = useSellerOrders({
    status: statusFilter,
    page,
    page_size: pageSize,
  })
  const updateStatus = useUpdateSellerPackageStatus()

  function closeDialog() {
    setSelectedItem(null)
    updateStatus.reset()
  }

  function handleUpdateStatus(input: UpdateSellerPackageStatusInput) {
    const wasOnlyItemOnPage = ordersQuery.data?.results.length === 1 && page > 1
    updateStatus.mutate(input, {
      onSuccess: (updated) => {
        if (
          statusFilter !== 'all' &&
          updated.package.status !== statusFilter &&
          wasOnlyItemOnPage
        ) {
          setPage((prev) => prev - 1)
        }
        setSelectedItem(updated)
        toast({
          variant: 'success',
          description: `وضعیت بستهٔ سفارش ${toPersianDigits(updated.order_number)} به «${packageStatusLabels[updated.package.status]}» تغییر کرد.`,
        })
      },
      onError: (error) => {
        toast({
          variant: 'danger',
          description: error.message,
        })
      },
    })
  }

  if (ordersQuery.isPending) {
    return (
      <SellerLayout>
        <Spinner />
      </SellerLayout>
    )
  }

  if (ordersQuery.isError) {
    return (
      <SellerLayout>
        <ErrorState onRetry={() => ordersQuery.refetch()} />
      </SellerLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(ordersQuery.data.count / pageSize))

  return (
    <SellerLayout>
      <section aria-labelledby="seller-orders-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="seller-orders-title" className={styles.title}>
              سفارش‌های فروشگاه
            </h1>
            <p className={styles.description}>
              فقط بسته‌های مربوط به فروشگاه شما نمایش داده می‌شود. می‌توانید وضعیت بسته‌های
              پرداخت‌شده را به‌روزرسانی کنید.
            </p>
          </div>

          <div className={styles.filter}>
            <Select
              label="وضعیت بسته"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as PackageStatus | 'all')
                setPage(1)
              }}
            >
              <option value="all">همه</option>
              {(Object.keys(packageStatusLabels) as PackageStatus[]).map((status) => (
                <option key={status} value={status}>
                  {packageStatusLabels[status]}
                </option>
              ))}
            </Select>
          </div>
        </header>

        {ordersQuery.data.count === 0 ? (
          <EmptyState
            title="بسته‌ای پیدا نشد"
            description={
              statusFilter === 'all'
                ? 'هنوز سفارشی شامل کالاهای فروشگاه شما ثبت نشده است.'
                : 'بسته‌ای با وضعیت انتخاب‌شده وجود ندارد.'
            }
          />
        ) : (
          <>
            <Table
              label="فهرست بسته‌های سفارش فروشنده"
              headers={[
                'شماره سفارش',
                'تاریخ',
                'گیرنده',
                'اقلام',
                'مبلغ کالاها',
                'پرداخت',
                'وضعیت بسته',
                'عملیات',
              ]}
            >
              {ordersQuery.data.results.map((item) => {
                const orderNumber = toPersianDigits(item.order_number)
                const canUpdate = item.allowed_next_statuses.length > 0

                return (
                  <tr key={`${item.order_id}:${item.package.id}`}>
                    <td className={styles.orderNumber}>{orderNumber}</td>
                    <td className={styles.nowrap}>{formatJalaliDate(item.order_created_at)}</td>
                    <td>
                      <div className={styles.receiver}>
                        <span>{item.customer_name}</span>
                        <span className={styles.city}>{item.shipping_city}</span>
                      </div>
                    </td>
                    <td className={styles.itemsSummary}>{summarizeItems(item)}</td>
                    <td className={styles.nowrap}>
                      <Toman amount={item.items_total} />
                    </td>
                    <td className={styles.nowrap}>
                      <Badge variant={paymentBadgeVariant[item.payment_status]}>
                        {paymentStatusLabels[item.payment_status]}
                      </Badge>
                    </td>
                    <td className={styles.nowrap}>
                      <Badge variant={packageBadgeVariant[item.package.status]}>
                        {packageStatusLabels[item.package.status]}
                      </Badge>
                    </td>
                    <td className={styles.nowrap}>
                      <Button
                        variant={canUpdate ? 'primary' : 'secondary'}
                        aria-label={`${canUpdate ? 'مدیریت' : 'مشاهده'} بستهٔ سفارش ${orderNumber}`}
                        onClick={() => {
                          updateStatus.reset()
                          setSelectedItem(item)
                        }}
                        className={styles.actionButton}
                      >
                        <Eye size={16} aria-hidden="true" />
                        {canUpdate ? 'مدیریت وضعیت' : 'مشاهده'}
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
              label="صفحه‌بندی سفارش‌های فروشنده"
            />
          </>
        )}
      </section>

      {selectedItem && (
        <PackageDetailsDialog
          key={`${selectedItem.order_id}:${selectedItem.package.id}:${selectedItem.package.status}`}
          item={selectedItem}
          isPending={updateStatus.isPending}
          error={updateStatus.error?.message}
          onUpdateStatus={handleUpdateStatus}
          onClose={closeDialog}
        />
      )}
    </SellerLayout>
  )
}
