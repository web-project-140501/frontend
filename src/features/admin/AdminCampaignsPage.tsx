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
import { useToast } from '@/shared/ui/useToast'
import {
  campaignStatusLabels,
  campaignTargetTypeLabels,
  type CampaignInput,
  type CampaignItem,
  type CampaignStatus,
} from './api/adminCampaignsApi'
import {
  useAdminCampaigns,
  useCampaignTargets,
  useCreateCampaign,
  useUpdateCampaign,
} from './api/useAdminCampaigns'
import { AdminLayout } from './components/AdminLayout'
import { CampaignFormDialog } from './components/CampaignFormDialog'
import { formatJalaliDate } from './utils/dates'
import styles from './AdminCampaignsPage.module.css'

const pageSize = 10

const statusBadgeVariant = {
  upcoming: 'accent',
  active: 'success',
  ended: 'neutral',
} as const satisfies Record<CampaignStatus, 'accent' | 'success' | 'neutral'>

type DialogState = { mode: 'create' } | { mode: 'edit'; campaign: CampaignItem } | null

export function AdminCampaignsPage() {
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [dialogState, setDialogState] = useState<DialogState>(null)
  const { toast } = useToast()

  const campaignsQuery = useAdminCampaigns({
    status: statusFilter,
    page,
    page_size: pageSize,
  })
  const targetsQuery = useCampaignTargets()
  const createMutation = useCreateCampaign()
  const updateMutation = useUpdateCampaign()

  function closeFormDialog() {
    setDialogState(null)
    createMutation.reset()
    updateMutation.reset()
  }

  function handleFormSubmit(input: CampaignInput) {
    if (!dialogState) return

    if (dialogState.mode === 'create') {
      createMutation.mutate(input, {
        onSuccess: (created) => {
          closeFormDialog()
          setPage(1)
          toast({
            variant: 'success',
            description: `کمپین «${created.title}» ساخته شد.`,
          })
        },
      })
      return
    }

    updateMutation.mutate(
      { id: dialogState.campaign.id, input },
      {
        onSuccess: (updated) => {
          if (
            statusFilter !== 'all' &&
            updated.status !== statusFilter &&
            page > 1 &&
            campaignsQuery.data?.results.length === 1
          ) {
            setPage(page - 1)
          }
          closeFormDialog()
          toast({
            variant: 'success',
            description: `کمپین «${updated.title}» ویرایش شد.`,
          })
        },
      },
    )
  }

  if (campaignsQuery.isPending || targetsQuery.isPending) {
    return (
      <AdminLayout>
        <Spinner />
      </AdminLayout>
    )
  }

  if (campaignsQuery.isError || targetsQuery.isError) {
    return (
      <AdminLayout>
        <ErrorState
          onRetry={() => {
            campaignsQuery.refetch()
            targetsQuery.refetch()
          }}
        />
      </AdminLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(campaignsQuery.data.count / pageSize))
  const activeMutation = dialogState?.mode === 'edit' ? updateMutation : createMutation

  return (
    <AdminLayout>
      <section aria-labelledby="admin-campaigns-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="admin-campaigns-title" className={styles.title}>
              کمپین‌ها
            </h1>
            <p className={styles.description}>
              کمپین‌های زمان‌دار را برای یک دسته‌بندی یا یک فروشنده بسازید و ویرایش کنید. در فاز
              اول، کمپین‌ها قیمت کالاها در فروشگاه را تغییر نمی‌دهند.
            </p>
          </div>

          <div className={styles.controls}>
            <div className={styles.filter}>
              <Select
                label="وضعیت"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as CampaignStatus | 'all')
                  setPage(1)
                }}
              >
                <option value="all">همه</option>
                <option value="upcoming">{campaignStatusLabels.upcoming}</option>
                <option value="active">{campaignStatusLabels.active}</option>
                <option value="ended">{campaignStatusLabels.ended}</option>
              </Select>
            </div>

            <Button onClick={() => setDialogState({ mode: 'create' })}>
              <Plus size={18} aria-hidden="true" />
              ساخت کمپین
            </Button>
          </div>
        </header>

        {campaignsQuery.data.count === 0 ? (
          <EmptyState
            title="کمپینی پیدا نشد"
            description="هنوز کمپینی با این وضعیت ثبت نشده است."
          />
        ) : (
          <>
            <Table
              label="فهرست کمپین‌ها"
              headers={['عنوان', 'درصد', 'هدف', 'شروع', 'پایان', 'وضعیت', 'عملیات']}
            >
              {campaignsQuery.data.results.map((campaign) => (
                <tr key={campaign.id}>
                  <td className={styles.titleCell}>{campaign.title}</td>
                  <td className={styles.nowrap}>{campaign.percent.toLocaleString('fa-IR')}٪</td>
                  <td className={styles.nowrap}>
                    {campaignTargetTypeLabels[campaign.target_type]}: {campaign.target_name}
                  </td>
                  <td className={styles.nowrap}>{formatJalaliDate(campaign.starts_at)}</td>
                  <td className={styles.nowrap}>{formatJalaliDate(campaign.ends_at)}</td>
                  <td className={styles.nowrap}>
                    <Badge variant={statusBadgeVariant[campaign.status]}>
                      {campaignStatusLabels[campaign.status]}
                    </Badge>
                  </td>
                  <td className={styles.nowrap}>
                    <Button
                      variant="secondary"
                      aria-label={`ویرایش کمپین ${campaign.title}`}
                      onClick={() => setDialogState({ mode: 'edit', campaign })}
                    >
                      ویرایش
                    </Button>
                  </td>
                </tr>
              ))}
            </Table>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی کمپین‌ها"
            />
          </>
        )}
      </section>

      {dialogState && (
        <CampaignFormDialog
          campaign={dialogState.mode === 'edit' ? dialogState.campaign : null}
          targets={targetsQuery.data}
          isPending={activeMutation.isPending}
          error={activeMutation.error}
          onSubmit={handleFormSubmit}
          onClose={closeFormDialog}
        />
      )}
    </AdminLayout>
  )
}
