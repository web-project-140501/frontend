import { useState } from 'react'
import type { SellerApplicationItem } from '@/features/seller/api/sellerApplicationsApi'
import {
  useReviewSellerApplication,
  useSellerApplications,
} from '@/features/seller/api/useSellerApplications'
import { applicationStatusLabels, type ApplicationStatus } from '@/shared/types/statuses'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Select } from '@/shared/ui/Select'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/utils/ApiError'
import { AdminLayout } from './components/AdminLayout'
import { AdminReasonDialog } from './components/AdminReasonDialog'
import styles from './AdminApplicationsPage.module.css'

const pageSize = 10

const statusBadgeVariant = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
} as const satisfies Record<ApplicationStatus, 'warning' | 'success' | 'danger'>

type PendingReview = {
  application: SellerApplicationItem
  decision: 'approved' | 'rejected'
}

function formatDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('fa-IR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
}

export function AdminApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [reviewTarget, setReviewTarget] = useState<PendingReview | null>(null)
  const { toast } = useToast()

  const applicationsQuery = useSellerApplications({
    status: statusFilter,
    page,
    page_size: pageSize,
  })
  const reviewMutation = useReviewSellerApplication()

  function closeDialog() {
    setReviewTarget(null)
    reviewMutation.reset()
  }

  function confirmReview(reason: string) {
    if (!reviewTarget) return
    const { application, decision } = reviewTarget

    reviewMutation.mutate(
      { id: application.id, decision, reason },
      {
        onSuccess: () => {
          // Reviewing the only pending row removes this page from the filtered list.
          if (
            statusFilter === 'pending' &&
            page > 1 &&
            applicationsQuery.data?.results.length === 1
          ) {
            setPage(page - 1)
          }
          closeDialog()
          toast({
            variant: 'success',
            description:
              decision === 'approved'
                ? `درخواست فروشندگی «${application.shop_name}» تأیید شد.`
                : `درخواست فروشندگی «${application.shop_name}» رد شد.`,
          })
        },
      },
    )
  }

  if (applicationsQuery.isPending) {
    return (
      <AdminLayout>
        <Spinner />
      </AdminLayout>
    )
  }

  if (applicationsQuery.isError) {
    return (
      <AdminLayout>
        <ErrorState onRetry={() => applicationsQuery.refetch()} />
      </AdminLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(applicationsQuery.data.count / pageSize))
  const dialogReasonError =
    reviewMutation.error instanceof ApiError
      ? (reviewMutation.error.fieldErrors.reason ?? reviewMutation.error.message)
      : reviewMutation.error?.message

  return (
    <AdminLayout>
      <section aria-labelledby="admin-applications-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="admin-applications-title" className={styles.title}>
              درخواست‌های فروشندگی
            </h1>
            <p className={styles.description}>
              درخواست‌های جدید را بررسی و با ثبت دلیل کوتاه تأیید یا رد کنید.
            </p>
          </div>

          <div className={styles.filter}>
            <Select
              label="وضعیت"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as ApplicationStatus | 'all')
                setPage(1)
              }}
            >
              <option value="all">همه</option>
              <option value="pending">{applicationStatusLabels.pending}</option>
              <option value="approved">{applicationStatusLabels.approved}</option>
              <option value="rejected">{applicationStatusLabels.rejected}</option>
            </Select>
          </div>
        </header>

        {applicationsQuery.data.count === 0 ? (
          <EmptyState
            title="درخواستی پیدا نشد"
            description="در حال حاضر درخواست فروشندگی با این وضعیت وجود ندارد."
          />
        ) : (
          <>
            <Table
              label="فهرست درخواست‌های فروشندگی"
              headers={['فروشگاه', 'متقاضی', 'توضیحات', 'وضعیت', 'دلیل', 'تاریخ', 'عملیات']}
            >
              {applicationsQuery.data.results.map((application) => (
                <tr key={application.id}>
                  <td className={styles.shopName}>{application.shop_name}</td>
                  <td className={styles.applicant}>
                    <span>{application.user_name}</span>
                    <span dir="ltr" className={styles.email}>
                      {application.user_email}
                    </span>
                  </td>
                  <td className={styles.textCell}>{application.description}</td>
                  <td className={styles.nowrap}>
                    <Badge variant={statusBadgeVariant[application.status]}>
                      {applicationStatusLabels[application.status]}
                    </Badge>
                  </td>
                  <td className={styles.textCell}>{application.reason || '—'}</td>
                  <td className={styles.nowrap}>{formatDate(application.created_at)}</td>
                  <td className={styles.nowrap}>
                    {application.status === 'pending' ? (
                      <div className={styles.actions}>
                        <Button
                          aria-label={`تأیید درخواست ${application.shop_name}`}
                          onClick={() => setReviewTarget({ application, decision: 'approved' })}
                        >
                          تأیید
                        </Button>
                        <Button
                          variant="danger"
                          aria-label={`رد درخواست ${application.shop_name}`}
                          onClick={() => setReviewTarget({ application, decision: 'rejected' })}
                        >
                          رد
                        </Button>
                      </div>
                    ) : (
                      <span className={styles.doneLabel}>بررسی شده</span>
                    )}
                  </td>
                </tr>
              ))}
            </Table>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی درخواست‌های فروشندگی"
            />
          </>
        )}
      </section>

      {reviewTarget && (
        <AdminReasonDialog
          title={
            reviewTarget.decision === 'approved' ? 'تأیید درخواست فروشندگی' : 'رد درخواست فروشندگی'
          }
          description={
            reviewTarget.decision === 'approved'
              ? `با تأیید «${reviewTarget.application.shop_name}»، نقش کاربر به فروشنده تغییر می‌کند.`
              : `آیا از رد درخواست «${reviewTarget.application.shop_name}» مطمئن هستید؟`
          }
          confirmLabel={reviewTarget.decision === 'approved' ? 'تأیید درخواست' : 'رد درخواست'}
          destructive={reviewTarget.decision === 'rejected'}
          reasonLabel={reviewTarget.decision === 'approved' ? 'دلیل تأیید' : 'دلیل رد'}
          reasonPlaceholder="دلیل این تصمیم در تاریخچه ثبت می‌شود..."
          isPending={reviewMutation.isPending}
          error={dialogReasonError}
          onConfirm={confirmReview}
          onCancel={closeDialog}
        />
      )}
    </AdminLayout>
  )
}
