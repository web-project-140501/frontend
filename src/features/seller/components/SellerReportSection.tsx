import { AlertTriangle, Clock, PackageCheck, Pencil, TrendingUp } from 'lucide-react'
import { Badge } from '@/shared/ui/Badge'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { Chart } from '@/shared/ui/Chart'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { Toman } from '@/shared/ui/Toman'
import { lowStockThreshold } from '../api/sellerOrdersApi'
import { useSellerSalesReport } from '../api/useSellerOrders'
import styles from './SellerReportSection.module.css'

export function SellerReportSection() {
  const reportQuery = useSellerSalesReport()

  if (reportQuery.isPending) {
    return <Spinner />
  }

  if (reportQuery.isError) {
    return <ErrorState onRetry={() => reportQuery.refetch()} />
  }

  const report = reportQuery.data
  const chartData = report.daily_sales.map((day) => ({
    label: day.label,
    value: day.total,
  }))

  return (
    <div className={styles.section}>
      <section aria-labelledby="seller-sales-summary-title" className={styles.block}>
        <div className={styles.blockHeader}>
          <h2 id="seller-sales-summary-title" className={styles.blockTitle}>
            گزارش فروش
          </h2>
          <p className={styles.blockDescription}>
            آمار فروش ناخالص کالاها بر اساس بسته‌های پرداخت‌شده و لغونشدهٔ فروشگاه شما محاسبه می‌شود.
          </p>
        </div>

        <div className={styles.statsGrid}>
          <Card as="article" className={styles.statCard}>
            <span className={styles.statLabel}>
              <TrendingUp size={18} aria-hidden="true" />
              فروش کالاها
            </span>
            <p className={styles.statValue}>
              <Toman amount={report.sales_total} />
            </p>
            <p className={styles.statMeta}>
              <span>هزینهٔ ارسال (جداگانه):</span>
              <Toman amount={report.shipping_total} />
            </p>
          </Card>

          <Card as="article" className={styles.statCard}>
            <span className={styles.statLabel}>
              <PackageCheck size={18} aria-hidden="true" />
              بسته‌های پرداخت‌شده
            </span>
            <p className={styles.statValue}>{report.package_count.toLocaleString('fa-IR')}</p>
            <p className={styles.statMeta}>
              {report.units_sold.toLocaleString('fa-IR')} عدد کالای فروخته‌شده
            </p>
          </Card>

          <Card as="article" className={styles.statCard}>
            <span className={styles.statLabel}>
              <Clock size={18} aria-hidden="true" />
              نیازمند پیگیری
            </span>
            <p className={styles.statValue}>{report.pending_count.toLocaleString('fa-IR')}</p>
            <p className={styles.statMeta}>بسته در انتظار تأیید یا آماده‌سازی</p>
          </Card>

          <Card as="article" className={styles.statCard}>
            <span className={styles.statLabel}>
              <AlertTriangle size={18} aria-hidden="true" />
              هشدار موجودی
            </span>
            <p className={styles.statValue}>{report.low_stock_count.toLocaleString('fa-IR')}</p>
            <p className={styles.statMeta}>
              گونه با موجودی {lowStockThreshold.toLocaleString('fa-IR')} عدد یا کمتر
            </p>
          </Card>
        </div>

        <Chart
          title="روند فروش روزانه"
          data={chartData}
          type="bar"
          unit="تومان"
          emptyText="هنوز فروش پرداخت‌شده‌ای برای نمایش در نمودار ثبت نشده است."
        />
      </section>

      <section aria-labelledby="seller-low-stock-title" className={styles.block}>
        <div className={styles.blockHeader}>
          <h2 id="seller-low-stock-title" className={styles.blockTitle}>
            کالاهای کم‌موجود و ناموجود
          </h2>
          <p className={styles.blockDescription}>
            گونه‌هایی که موجودی آن‌ها {lowStockThreshold.toLocaleString('fa-IR')} عدد یا کمتر است.
          </p>
        </div>

        {report.low_stock_variants.length === 0 ? (
          <EmptyState
            title="هشدار موجودی ندارید"
            description="موجودی همهٔ گونه‌های فروشگاه شما بیشتر از حد آستانه است."
          />
        ) : (
          <Table
            label="گونه‌های کم‌موجود و ناموجود"
            headers={['کالا', 'گونه', 'قیمت', 'موجودی', 'عملیات']}
          >
            {report.low_stock_variants.map((item) => (
              <tr key={`${item.product_id}:${item.variant_id}`}>
                <td>
                  <div className={styles.productCell}>
                    <img
                      src={item.product_image}
                      alt=""
                      width={44}
                      height={44}
                      className={styles.thumb}
                    />
                    <span className={styles.productTitle}>{item.product_title}</span>
                  </div>
                </td>
                <td className={styles.nowrap}>{item.variant_name}</td>
                <td className={styles.nowrap}>
                  <Toman amount={item.price} />
                </td>
                <td className={styles.nowrap}>
                  {item.stock === 0 ? (
                    <Badge variant="danger">ناموجود</Badge>
                  ) : (
                    <Badge variant="warning">کم‌موجود ({item.stock.toLocaleString('fa-IR')})</Badge>
                  )}
                </td>
                <td className={styles.nowrap}>
                  <ButtonLink
                    to={`/seller/products/${item.product_id}`}
                    variant="secondary"
                    aria-label={`ویرایش موجودی ${item.product_title} - ${item.variant_name}`}
                    className={styles.actionButton}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    ویرایش موجودی
                  </ButtonLink>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </section>
    </div>
  )
}
