import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import styles from '@/features/seller/PanelOverview.module.css'
import { AdminLayout } from './components/AdminLayout'

export function AdminPage() {
  return (
    <AdminLayout>
      <section aria-labelledby="admin-home-title" className={styles.page}>
        <header className={styles.header}>
          <h1 id="admin-home-title" className={styles.title}>
            پنل مدیر
          </h1>
          <p className={styles.description}>
            از منوی کناری، درخواست‌های فروشندگی، تاریخچهٔ تغییرها و سایر بخش‌های مدیریتی را مدیریت
            کنید.
          </p>
        </header>

        <div className={styles.grid}>
          <Card as="article" className={styles.card}>
            <h2 className={styles.cardTitle}>درخواست‌های فروشندگی</h2>
            <p className={styles.cardText}>
              درخواست فروشنده‌های تازه را بررسی و با ثبت دلیل تأیید یا رد کنید.
            </p>
            <div className={styles.actions}>
              <ButtonLink to="/admin/applications">بررسی درخواست‌ها</ButtonLink>
            </div>
          </Card>

          <Card as="article" className={styles.card}>
            <h2 className={styles.cardTitle}>تاریخچهٔ تغییرها</h2>
            <p className={styles.cardText}>
              همهٔ تغییرهای مدیریتی را همراه با دلیل، زمان و نام مدیر ببینید.
            </p>
            <div className={styles.actions}>
              <ButtonLink to="/admin/history" variant="secondary">
                مشاهدهٔ تاریخچه
              </ButtonLink>
            </div>
          </Card>
        </div>
      </section>
    </AdminLayout>
  )
}
