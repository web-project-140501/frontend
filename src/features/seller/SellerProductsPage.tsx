import { Plus } from 'lucide-react'
import { useState } from 'react'
import { getMainVariant } from '@/features/products/utils/mainVariant'
import type { Product } from '@/shared/types/models'
import { Badge } from '@/shared/ui/Badge'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { Spinner } from '@/shared/ui/Spinner'
import { Table } from '@/shared/ui/Table'
import { Toman } from '@/shared/ui/Toman'
import { useSellerProducts } from './api/useSellerProducts'
import { SellerLayout } from './components/SellerLayout'
import styles from './SellerProductsPage.module.css'

const pageSize = 10

function getTotalStock(product: Product) {
  return product.variants.reduce((sum, variant) => sum + variant.stock, 0)
}

function getStockBadge(totalStock: number) {
  if (totalStock === 0) return <Badge variant="danger">ناموجود</Badge>
  if (totalStock <= 3) {
    return <Badge variant="warning">کم‌موجود ({totalStock.toLocaleString('fa-IR')})</Badge>
  }
  return <Badge variant="success">{totalStock.toLocaleString('fa-IR')} عدد</Badge>
}

export function SellerProductsPage() {
  const [page, setPage] = useState(1)
  const products = useSellerProducts({ page, page_size: pageSize })

  if (products.isPending) {
    return (
      <SellerLayout>
        <Spinner />
      </SellerLayout>
    )
  }

  if (products.isError) {
    return (
      <SellerLayout>
        <ErrorState onRetry={() => products.refetch()} />
      </SellerLayout>
    )
  }

  const totalPages = Math.max(1, Math.ceil(products.data.count / pageSize))

  return (
    <SellerLayout>
      <section aria-labelledby="seller-products-title" className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 id="seller-products-title" className={styles.title}>
              کالاهای من
            </h1>
            <p className={styles.description}>
              فهرست کالاهای فروشگاه شما همراه با قیمت و وضعیت موجودی.
            </p>
          </div>
          <ButtonLink to="/seller/products/new" className={styles.addButton}>
            <Plus size={18} aria-hidden="true" />
            افزودن کالای جدید
          </ButtonLink>
        </header>

        {products.data.count === 0 ? (
          <EmptyState
            title="هنوز کالایی ثبت نکرده‌اید"
            description="برای شروع فروش، اولین کالای خود را همراه با گونه و موجودی ثبت کنید."
          >
            <ButtonLink to="/seller/products/new">افزودن کالای جدید</ButtonLink>
          </EmptyState>
        ) : (
          <>
            <Table
              label="کالاهای فروشنده"
              headers={['کالا', 'دسته‌بندی', 'گونه‌ها', 'قیمت اصلی', 'موجودی']}
            >
              {products.data.results.map((product) => {
                const mainVariant = getMainVariant(product)
                const totalStock = getTotalStock(product)

                return (
                  <tr key={product.id}>
                    <td>
                      <div className={styles.productCell}>
                        <img
                          src={product.images[0] ?? '/product-placeholder.svg'}
                          alt=""
                          width={48}
                          height={48}
                          className={styles.thumb}
                        />
                        <span className={styles.productTitle}>{product.title}</span>
                      </div>
                    </td>
                    <td className={styles.nowrap}>{product.category_name}</td>
                    <td className={styles.nowrap}>
                      {product.variants.length.toLocaleString('fa-IR')} گونه
                    </td>
                    <td className={styles.nowrap}>
                      <Toman amount={mainVariant.price} />
                    </td>
                    <td className={styles.nowrap}>{getStockBadge(totalStock)}</td>
                  </tr>
                )
              })}
            </Table>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              label="صفحه‌بندی کالاهای فروشنده"
            />
          </>
        )}
      </section>
    </SellerLayout>
  )
}
