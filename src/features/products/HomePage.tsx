import { Cable, Headphones, Package, Smartphone, Watch } from 'lucide-react'
import { Link } from 'react-router'
import { useCart } from '@/features/cart/useCart'
import type { Product } from '@/shared/types/models'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Spinner } from '@/shared/ui/Spinner'
import styles from './HomePage.module.css'
import { getDiscountPercent, getMainVariant } from './mainVariant'
import { ProductCard } from './ProductCard'
import { useCategories, useProducts } from './useProducts'

const productsPerSection = 4

const categoryIcons = { phone: Smartphone, audio: Headphones, watch: Watch, accessory: Cable }

function CategoryIcon({ id }: { id: string }) {
  // Categories added later by the admin get the general icon.
  const Icon = categoryIcons[id as keyof typeof categoryIcons] ?? Package
  return <Icon size={26} aria-hidden="true" />
}

function getSections(products: Product[]) {
  const newest = products.toSorted((a, b) => b.created_at.localeCompare(a.created_at))
  const discounted = products.filter((product) => getDiscountPercent(getMainVariant(product)) > 0)

  return [
    {
      id: 'suggested',
      title: 'پیشنهاد بلوما',
      products: products.filter((product) => product.is_suggested),
    },
    { id: 'new', title: 'کالاهای تازه', products: newest },
    { id: 'discounted', title: 'تخفیف‌دارها', products: discounted },
  ]
}

export function HomePage() {
  const { data: products, isPending, isError, refetch } = useProducts()
  const { data: categories = [] } = useCategories()
  const { getQuantity, addToCart } = useCart()

  if (isPending) return <Spinner />
  if (isError) return <ErrorState onRetry={refetch} />
  if (products.length === 0) {
    return <EmptyState title="هنوز کالایی نیست" description="به‌زودی کالاها اضافه می‌شوند." />
  }

  return (
    <div className={styles.page}>
      <h1>خانه</h1>

      <section aria-labelledby="categories" className={styles.section}>
        <h2 id="categories">دسته‌ها</h2>
        <ul className={styles.categories}>
          {categories.map((category) => (
            <li key={category.id}>
              <Link to={`/products?category=${category.id}`} className={styles.category}>
                <CategoryIcon id={category.id} />
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {getSections(products).map((section) => (
        <section key={section.id} aria-labelledby={section.id} className={styles.section}>
          <h2 id={section.id}>{section.title}</h2>
          <ul className={styles.products}>
            {section.products.slice(0, productsPerSection).map((product) => (
              <li key={product.id}>
                <ProductCard product={product} getQuantity={getQuantity} onAddToCart={addToCart} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
