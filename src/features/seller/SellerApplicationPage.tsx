import { useState, type FormEvent } from 'react'
import { useAuth } from '@/features/auth/api/useAuth'
import { applicationStatusLabels, type ApplicationStatus } from '@/shared/types/statuses'
import { Alert } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Input } from '@/shared/ui/Input'
import { Spinner } from '@/shared/ui/Spinner'
import { Textarea } from '@/shared/ui/Textarea'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/utils/ApiError'
import { useMySellerApplications, useSubmitSellerApplication } from './api/useSellerApplications'
import styles from './SellerApplicationPage.module.css'

const statusBadgeVariant = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
} as const satisfies Record<ApplicationStatus, 'warning' | 'success' | 'danger'>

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

export function SellerApplicationPage() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const { toast } = useToast()
  const applicationsQuery = useMySellerApplications()
  const submitMutation = useSubmitSellerApplication()

  const [shopName, setShopName] = useState('')
  const [description, setDescription] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (isAuthLoading || applicationsQuery.isPending) return <Spinner />
  if (applicationsQuery.isError) return <ErrorState onRetry={() => applicationsQuery.refetch()} />

  if (user?.role === 'seller') {
    return (
      <EmptyState
        title="شما هم‌اکنون فروشنده هستید"
        description="برای ثبت و مدیریت کالاها وارد پنل فروشنده شوید."
      >
        <ButtonLink to="/seller">رفتن به پنل فروشنده</ButtonLink>
      </EmptyState>
    )
  }

  if (user?.role === 'admin') {
    return (
      <EmptyState
        title="درخواست فروشندگی برای حساب مشتری است"
        description="از پنل مدیر می‌توانید درخواست‌های فروشندگی کاربران را بررسی کنید."
      >
        <ButtonLink to="/admin/applications">مدیریت درخواست‌های فروشندگی</ButtonLink>
      </EmptyState>
    )
  }

  const applications = applicationsQuery.data
  const pendingApplication = applications.find((item) => item.status === 'pending')
  const latestRejected =
    !pendingApplication && applications[0]?.status === 'rejected' ? applications[0] : undefined
  const apiErrors = submitMutation.error instanceof ApiError ? submitMutation.error.fieldErrors : {}
  const errors = { ...apiErrors, ...fieldErrors }
  const bannerError = formError ?? submitMutation.error?.message ?? null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: Record<string, string> = {}
    if (!shopName.trim()) nextErrors.shop_name = 'نام فروشگاه را وارد کنید.'
    if (!description.trim()) {
      nextErrors.description = 'توضیح کوتاهی دربارهٔ کالاها و فعالیت فروشگاه بنویسید.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      setFormError('لطفاً خطاهای فرم را برطرف کنید.')
      return
    }

    setFieldErrors({})
    setFormError(null)
    submitMutation.mutate(
      { shop_name: shopName, description },
      {
        onSuccess: () => {
          setShopName('')
          setDescription('')
          toast({
            variant: 'success',
            description: 'درخواست فروشندگی شما ثبت شد و در صف بررسی مدیر قرار گرفت.',
          })
        },
      },
    )
  }

  return (
    <section aria-labelledby="seller-application-title" className={styles.page}>
      <header className={styles.header}>
        <h1 id="seller-application-title" className={styles.title}>
          درخواست فروشندگی
        </h1>
        <p className={styles.description}>
          برای شروع فروش در بلوما، مشخصات فروشگاه خود را ثبت کنید تا پس از تأیید مدیر فعال شود.
        </p>
      </header>

      {pendingApplication ? (
        <Card as="section" aria-labelledby="pending-application-title" className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 id="pending-application-title" className={styles.cardTitle}>
              درخواست شما در حال بررسی است
            </h2>
            <Badge variant="warning">{applicationStatusLabels.pending}</Badge>
          </div>
          <dl className={styles.details}>
            <div>
              <dt>نام فروشگاه</dt>
              <dd>{pendingApplication.shop_name}</dd>
            </div>
            <div>
              <dt>توضیحات</dt>
              <dd>{pendingApplication.description}</dd>
            </div>
            <div>
              <dt>تاریخ ثبت</dt>
              <dd>{formatDate(pendingApplication.created_at)}</dd>
            </div>
          </dl>
          <p className={styles.note}>
            تا زمان بررسی این درخواست، امکان ثبت درخواست جدید وجود ندارد.
          </p>
        </Card>
      ) : (
        <Card as="section" aria-labelledby="new-application-title" className={styles.card}>
          <h2 id="new-application-title" className={styles.cardTitle}>
            ثبت درخواست جدید
          </h2>

          {latestRejected && (
            <Alert variant="danger" title="درخواست قبلی شما رد شد">
              {latestRejected.reason}
            </Alert>
          )}

          {bannerError && (
            <Alert variant="danger" title="ثبت درخواست انجام نشد">
              {bannerError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className={styles.form}>
            <Input
              label="نام فروشگاه"
              placeholder="مثلاً گجت نگار"
              value={shopName}
              onChange={(event) => {
                setShopName(event.target.value)
                if (fieldErrors.shop_name) {
                  setFieldErrors((prev) => ({ ...prev, shop_name: '' }))
                }
              }}
              error={errors.shop_name || undefined}
              disabled={submitMutation.isPending}
            />
            <Textarea
              label="توضیحات فروشگاه"
              placeholder="نوع کالاها و سابقهٔ فروش خود را کوتاه توضیح دهید..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: '' }))
                }
              }}
              error={errors.description || undefined}
              disabled={submitMutation.isPending}
            />
            <div>
              <Button type="submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'در حال ثبت...' : 'ارسال درخواست'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {applications.length > 0 && (
        <section aria-labelledby="application-history-title" className={styles.history}>
          <h2 id="application-history-title" className={styles.historyTitle}>
            سوابق درخواست‌های من
          </h2>
          <ul className={styles.historyList}>
            {applications.map((application) => (
              <li key={application.id}>
                <Card className={styles.historyItem}>
                  <div className={styles.cardHeader}>
                    <strong>{application.shop_name}</strong>
                    <Badge variant={statusBadgeVariant[application.status]}>
                      {applicationStatusLabels[application.status]}
                    </Badge>
                  </div>
                  <p className={styles.historyMeta}>{formatDate(application.created_at)}</p>
                  <p>{application.description}</p>
                  {application.reason && (
                    <p className={styles.reason}>
                      <strong>دلیل مدیر: </strong>
                      {application.reason}
                    </p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
