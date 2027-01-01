import { Plus } from 'lucide-react'
import { useState } from 'react'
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
import { ApiError } from '@/shared/utils/ApiError'
import {
  discountCodeStatusLabels,
  type DiscountCodeInput,
  type DiscountCodeItem,
  type DiscountCodeStatus,
} from './api/adminDiscountsApi'
import {
  useAdminDiscounts,
  useCreateDiscountCode,
  useSetDiscountCodeActive,
  useUpdateDiscountCode,
} from './api/useAdminDiscounts'
import { AdminLayout } from './components/AdminLayout'
import { AdminReasonDialog } from './components/AdminReasonDialog'
import { DiscountCodeFormDialog } from './components/DiscountCodeFormDialog'
import { formatJalaliDate } from './utils/dates'
import styles from './AdminDiscountsPage.module.css'

const pageSize = 10

const statusBadgeVariant = {
  active: 'success',
  inactive: 'neutral',
  expired: 'danger',
  exhausted: 'warning',
} as const satisfies Record<DiscountCodeStatus, 'success' | 'neutral' | 'danger' | 'warning'>

type DialogState = { mode: 'create' } | { mode: 'edit'; discount: DiscountCodeItem } | null

type ToggleTarget = {
  discount: DiscountCodeItem
  nextActive: boolean
}

export function AdminDiscountsPage() {
  const [statusFilter, setStatusFilter] = useState<DiscountCodeStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [dialogState, setDialogState] = useState<DialogState>(null)
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null)
  const { toast } = useToast()

  const discountsQuery = useAdminDiscounts({
    status: statusFilter,
    page,
    page_size: pageSize,
  })
  const createMutation = useCreateDiscountCode()
  const updateMutation = useUpdateDiscountCode()
  const toggleMutation = useSetDiscountCodeActive()

  function closeFormDialog() {
    setDialogState(null)
    createMutation.reset()
    updateMutation.reset()
  }

  function closeToggleDialog() {
    setToggleTarget(null)
    toggleMutation.reset()
  }

  function handleFormSubmit(input: DiscountCodeInput) {
    if (!dialogState) return

    if (dialogState.mode === 'create') {
      createMutation.mutate(input, {
        onSuccess: (created) => {
          closeFormDialog()
          setPage(1)
          toast({
            variant: 'success',
            description: `کد تخفیف ${created.code} ساخته شد.`,
          })
        },
      })
      return
    }

    updateMutation.mutate(
      { id: dialogState.discount.id, input },
      {
        onSuccess: (updated) => {
          if (
            statusFilter !== 'all' &&
            updated.status !== statusFilter &&
            page > 1 &&
            discountsQuery.data?.results.length === 1
          ) {
            setPage(page - 1)
          }
          closeFormDialog()
          toast({
            variant: 'success',
            description: `کد تخفیف ${updated.code} ویرایش شد.`,
          })
        },
      },
    )
  }

  function handleConfirmToggle(reason: string) {
    if (!toggleTarget) return
    const { discount, nextActive } = toggleTarget

    toggleMutation.mutate(
      { id: discount.id, is_active: nextActive, reason },
      {
        onSuccess: (updated) => {
          if (
            statusFilter !== 'all' &&
            updated.status !== statusFilter &&
            page > 1 &&
            discountsQuery.data?.results.length === 1
          ) {
            setPage(page - 1)
          }
          closeToggleDialog()
          toast({
            variant: 'success',
            description: nextActive
              ? `کد تخفیف ${updated.code} فعال شد.`
              : `کد تخفیف ${updated.code} غیرفعال شد.`,
          })
        },
      },
    )
  }

  if (discountsQuery.isPending) {
    return (
      <AdminLayout>
        <Spinner />
      </AdminLayout>
    )
  }

  if (discountsQuery.isError) {
    return (
      <AdminLayout>
        <ErrorState onRetry={() => discountsQuery.refetch()} />
      </AdminLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(discountsQuery.data.count / pageSize))
  const activeMutation = dialogState?.mode === 'edit' ? updateMutation : createMutation
  const toggleReasonError =
    toggleMutation.error instanceof ApiError
      ? (toggleMutation.error.fieldErrors.reason ?? toggleMutation.error.message)
      : toggleMutation.error?.message

  return (
    <AdminLayout>
      <section aria-labelledby="admin-discounts-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="admin-discounts-title" className={styles.title}>
              کدهای تخفیف
            </h1>
            <p className={styles.description}>
              کدهای تخفیف سبد خرید را بسازید، ویرایش کنید یا با ثبت دلیل فعال و غیرفعال کنید.
            </p>
          </div>

          <div className={styles.controls}>
            <div className={styles.filter}>
              <Select
                label="وضعیت"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as DiscountCodeStatus | 'all')
                  setPage(1)
                }}
              >
                <option value="all">همه</option>
                <option value="active">{discountCodeStatusLabels.active}</option>
                <option value="inactive">{discountCodeStatusLabels.inactive}</option>
                <option value="expired">{discountCodeStatusLabels.expired}</option>
                <option value="exhausted">{discountCodeStatusLabels.exhausted}</option>
              </Select>
            </div>

            <Button onClick={() => setDialogState({ mode: 'create' })}>
              <Plus size={18} aria-hidden="true" />
              ساخت کد تخفیف
            </Button>
          </div>
        </header>

        {discountsQuery.data.count === 0 ? (
          <EmptyState
            title="کد تخفیفی پیدا نشد"
            description="هنوز کد تخفیفی با این وضعیت ثبت نشده است."
          />
        ) : (
          <>
            <Table
              label="فهرست کدهای تخفیف"
              headers={['کد', 'درصد', 'حداقل سفارش', 'استفاده', 'تاریخ انقضا', 'وضعیت', 'عملیات']}
            >
              {discountsQuery.data.results.map((discount) => (
                <tr key={discount.id}>
                  <td className={styles.codeCell}>
                    <span dir="ltr">{discount.code}</span>
                  </td>
                  <td className={styles.nowrap}>{discount.percent.toLocaleString('fa-IR')}٪</td>
                  <td className={styles.nowrap}>
                    {discount.min_order_total === 0 ? (
                      'بدون حداقل'
                    ) : (
                      <Toman amount={discount.min_order_total} />
                    )}
                  </td>
                  <td className={styles.nowrap}>
                    {discount.used_count.toLocaleString('fa-IR')} از{' '}
                    {discount.usage_limit.toLocaleString('fa-IR')}
                  </td>
                  <td className={styles.nowrap}>{formatJalaliDate(discount.expires_at)}</td>
                  <td className={styles.nowrap}>
                    <Badge variant={statusBadgeVariant[discount.status]}>
                      {discountCodeStatusLabels[discount.status]}
                    </Badge>
                  </td>
                  <td className={styles.nowrap}>
                    <div className={styles.actions}>
                      <Button
                        variant="secondary"
                        aria-label={`ویرایش کد ${discount.code}`}
                        onClick={() => setDialogState({ mode: 'edit', discount })}
                      >
                        ویرایش
                      </Button>
                      <Button
                        variant={discount.is_active ? 'danger' : 'secondary'}
                        aria-label={
                          discount.is_active
                            ? `غیرفعال‌سازی کد ${discount.code}`
                            : `فعال‌سازی کد ${discount.code}`
                        }
                        onClick={() =>
                          setToggleTarget({ discount, nextActive: !discount.is_active })
                        }
                      >
                        {discount.is_active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی کدهای تخفیف"
            />
          </>
        )}
      </section>

      {dialogState && (
        <DiscountCodeFormDialog
          discount={dialogState.mode === 'edit' ? dialogState.discount : null}
          isPending={activeMutation.isPending}
          error={activeMutation.error}
          onSubmit={handleFormSubmit}
          onClose={closeFormDialog}
        />
      )}

      {toggleTarget && (
        <AdminReasonDialog
          title={
            toggleTarget.nextActive
              ? `فعال‌سازی کد ${toggleTarget.discount.code}`
              : `غیرفعال‌سازی کد ${toggleTarget.discount.code}`
          }
          description={
            toggleTarget.nextActive
              ? 'با فعال‌سازی این کد، در صورت معتبر بودن تاریخ و ظرفیت، دوباره در سبد خرید پذیرفته می‌شود.'
              : `آیا از غیرفعال‌سازی کد «${toggleTarget.discount.code}» مطمئن هستید؟ مشتریان دیگر نمی‌توانند از آن استفاده کنند.`
          }
          confirmLabel={toggleTarget.nextActive ? 'فعال‌سازی' : 'غیرفعال‌سازی'}
          destructive={!toggleTarget.nextActive}
          reasonLabel={toggleTarget.nextActive ? 'دلیل فعال‌سازی' : 'دلیل غیرفعال‌سازی'}
          reasonPlaceholder="دلیل این تغییر در تاریخچه ثبت می‌شود..."
          isPending={toggleMutation.isPending}
          error={toggleReasonError}
          onConfirm={handleConfirmToggle}
          onCancel={closeToggleDialog}
        />
      )}
    </AdminLayout>
  )
}
