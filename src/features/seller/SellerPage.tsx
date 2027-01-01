import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { SellerLayout } from './components/SellerLayout'
import { SellerReportSection } from './components/SellerReportSection'
import styles from './PanelOverview.module.css'

export function SellerPage() {
  return (
    <SellerLayout>
      <section aria-labelledby="seller-home-title" className={styles.page}>
        <header className={styles.header}>
          <h1 id="seller-home-title" className={styles.title}>
            پنل فروشنده
          </h1>
          <p className={styles.description}>
            از منوی کناری، کالاها، سفارش‌ها، مرجوعی‌ها و پرسش‌های مشتریان را مدیریت کنید.
          </p>
        </header>

        <div className={styles.grid}>
          <Card as="article" className={styles.card}>
            <h2 className={styles.cardTitle}>کالاها</h2>
            <p className={styles.cardText}>
              کالاهای خود را ثبت کنید، گونه و موجودی آن‌ها را به‌روزرسانی کنید یا حذف کنید.
            </p>
            <div className={styles.actions}>
              <ButtonLink to="/seller/products">مدیریت کالاها</ButtonLink>
              <ButtonLink to="/seller/products/new" variant="secondary">
                افزودن کالای جدید
              </ButtonLink>
            </div>
          </Card>

          <Card as="article" className={styles.card}>
            <h2 className={styles.cardTitle}>سفارش‌ها</h2>
            <p className={styles.cardText}>
              بسته‌های فروشگاه خود را بررسی کنید و وضعیت ارسال آن‌ها را به‌روزرسانی کنید.
            </p>
            <div className={styles.actions}>
              <ButtonLink to="/seller/orders">مدیریت سفارش‌ها</ButtonLink>
            </div>
          </Card>

          <Card as="article" className={styles.card}>
            <h2 className={styles.cardTitle}>مرجوعی‌ها</h2>
            <p className={styles.cardText}>
              وضعیت درخواست‌های بازگشت کالاهای مرتبط با فروشگاه خود را مشاهده کنید.
            </p>
            <div className={styles.actions}>
              <ButtonLink to="/seller/returns" variant="secondary">
                مشاهده مرجوعی‌ها
              </ButtonLink>
            </div>
          </Card>
        </div>

        <SellerReportSection />
      </section>
    </SellerLayout>
  )
}
