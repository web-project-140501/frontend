import { useNavigate, useParams } from 'react-router'
import { useCategories } from '@/features/products/api/useProducts'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import { useToast } from '@/shared/ui/useToast'
import {
  useCreateSellerProduct,
  useSellerProduct,
  useUpdateSellerProduct,
} from './api/useSellerProducts'
import { SellerLayout } from './components/SellerLayout'
import { SellerProductForm } from './components/SellerProductForm'
import styles from './SellerProductsPage.module.css'

export function SellerProductFormPage() {
  const { productId } = useParams()
  const isEditing = Boolean(productId)
  const navigate = useNavigate()
  const { toast } = useToast()
  const categories = useCategories()
  const productQuery = useSellerProduct(productId)
  const createProduct = useCreateSellerProduct()
  const updateProduct = useUpdateSellerProduct(productId ?? '')

  if (categories.isPending || (isEditing && productQuery.isPending)) {
    return (
      <SellerLayout>
        <Spinner />
      </SellerLayout>
    )
  }

  if (categories.isError) {
    return (
      <SellerLayout>
        <ErrorState onRetry={() => categories.refetch()} />
      </SellerLayout>
    )
  }

  if (isEditing && productQuery.isError) {
    return (
      <SellerLayout>
        <EmptyState title="کالا پیدا نشد" description={productQuery.error.message}>
          <ButtonLink to="/seller/products">بازگشت به کالاهای من</ButtonLink>
        </EmptyState>
      </SellerLayout>
    )
  }

  if (categories.data.length === 0) {
    return (
      <SellerLayout>
        <EmptyState
          title="هنوز دسته‌بندی ثبت نشده است"
          description="ابتدا باید دست‌کم یک دسته‌بندی در فروشگاه وجود داشته باشد."
        />
      </SellerLayout>
    )
  }

  const activeMutation = isEditing ? updateProduct : createProduct

  return (
    <SellerLayout>
      <section aria-labelledby="seller-product-form-title" className={styles.page}>
        <header className={styles.headingGroup}>
          <h1 id="seller-product-form-title" className={styles.title}>
            {isEditing ? 'ویرایش کالا' : 'افزودن کالای جدید'}
          </h1>
          <p className={styles.description}>
            {isEditing
              ? 'تغییرهای کالا، گونه‌ها و موجودی را ذخیره کنید.'
              : 'اطلاعات کالا، گونه‌ها، قیمت و موجودی را وارد کنید تا در فروشگاه نمایش داده شود.'}
          </p>
        </header>

        <SellerProductForm
          key={isEditing ? productQuery.data?.id : 'new'}
          categories={categories.data}
          initialProduct={isEditing ? productQuery.data : undefined}
          submitLabel={isEditing ? 'ذخیرهٔ تغییرها' : 'ثبت کالا'}
          isPending={activeMutation.isPending}
          submitError={activeMutation.error}
          onSubmit={(input) => {
            activeMutation.mutate(input, {
              onSuccess: () => {
                toast({
                  variant: 'success',
                  description: isEditing
                    ? 'تغییرهای کالا با موفقیت ذخیره شد.'
                    : 'کالای جدید با موفقیت ثبت شد.',
                })
                navigate('/seller/products')
              },
            })
          }}
        />
      </section>
    </SellerLayout>
  )
}
