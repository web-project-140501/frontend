import { useState } from 'react'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { useAdminHistory } from './api/useAdminHistory'
import { AdminLayout } from './components/AdminLayout'
import styles from './AdminHistoryPage.module.css'

const pageSize = 10

function formatDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleString('fa-IR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
}

export function AdminHistoryPage() {
  const [page, setPage] = useState(1)
  const history = useAdminHistory({ page, page_size: pageSize })

  if (history.isPending) {
    return (
      <AdminLayout>
        <Spinner />
      </AdminLayout>
    )
  }
  if (history.isError) {
    return (
      <AdminLayout>
        <ErrorState onRetry={() => history.refetch()} />
      </AdminLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(history.data.count / pageSize))

  return (
    <AdminLayout>
      <section aria-labelledby="admin-history-title" className={styles.page}>
        <header className={styles.header}>
          <h1 id="admin-history-title" className={styles.title}>
            تاریخچهٔ تغییرها
          </h1>
          <p className={styles.description}>
            همهٔ تغییرهای مدیریتی همراه با نام مدیر، زمان و دلیل کوتاه ثبت می‌شوند.
          </p>
        </header>

        {history.data.count === 0 ? (
          <EmptyState
            title="هنوز تغییری ثبت نشده است"
            description="پس از انجام تغییرهای مدیریتی، گزارش آن‌ها این‌جا نمایش داده می‌شود."
          />
        ) : (
          <>
            <Table label="تاریخچهٔ تغییرهای مدیریتی" headers={['زمان', 'مدیر', 'تغییر', 'دلیل']}>
              {history.data.results.map((event) => (
                <tr key={event.id}>
                  <td className={styles.date}>{formatDate(event.created_at)}</td>
                  <td className={styles.admin}>{event.admin_name}</td>
                  <td>{event.action}</td>
                  <td className={styles.reason}>{event.reason}</td>
                </tr>
              ))}
            </Table>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی تاریخچهٔ تغییرها"
            />
          </>
        )}
      </section>
    </AdminLayout>
  )
}
