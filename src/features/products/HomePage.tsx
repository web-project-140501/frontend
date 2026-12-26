import { Input } from '@/shared/ui/Input'
import { Spinner } from '@/shared/ui/Spinner'
import styles from './HomePage.module.css'
import { ProductCard, type ProductSummary } from './ProductCard'

const sampleProducts: ProductSummary[] = [
  {
    id: '1',
    title: 'هدفون بی‌سیم',
    seller: 'فروشگاه آوا',
    image: '/product-placeholder.svg',
    price: 2450000,
    stock: 5,
  },
  {
    id: '2',
    title: 'کوله‌پشتی روزمره با جای لپ‌تاپ و جیب ضدآب',
    seller: 'چرم نوین',
    image: '/product-placeholder.svg',
    price: 1280000,
    originalPrice: 1600000,
    stock: 3,
  },
  {
    id: '3',
    title: 'چراغ مطالعه',
    seller: 'خانه روشن',
    image: '/product-placeholder.svg',
    price: 690000,
    stock: 0,
  },
  {
    id: '4',
    title: 'ماگ سرامیکی',
    seller: 'خانه روشن',
    image: '/product-placeholder.svg',
    price: 185000,
    stock: 12,
  },
]

export function HomePage() {
  return (
    <div className={styles.page}>
      <h1>خانه</h1>

      <section aria-labelledby="products-title" className={styles.section}>
        <h2 id="products-title">کالاهای تازه</h2>
        <ul className={styles.products}>
          {sampleProducts.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="fields-title" className={styles.section}>
        <h2 id="fields-title">فیلدها</h2>
        <div className={styles.form}>
          <Input label="نام" placeholder="نام خود را بنویسید" />
          <Input label="ایمیل" type="email" defaultValue="ali@" error="ایمیل درست نیست." />
        </div>
      </section>

      <section aria-labelledby="loading-title" className={styles.section}>
        <h2 id="loading-title">بارگذاری</h2>
        <Spinner />
      </section>
    </div>
  )
}
