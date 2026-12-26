import { useCart } from '@/features/cart/useCart'
import styles from './HomePage.module.css'
import { ProductCard } from './ProductCard'
import { sampleSections } from './sampleSections'

export function HomePage() {
  const { getQuantity, addToCart } = useCart()

  return (
    <div className={styles.page}>
      <h1>خانه</h1>

      {sampleSections.map((section) => (
        <section key={section.id} aria-labelledby={section.id} className={styles.section}>
          <h2 id={section.id}>{section.title}</h2>
          <ul className={styles.products}>
            {section.products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  quantityInCart={getQuantity(product.id)}
                  onAddToCart={() => addToCart({ productId: product.id, stock: product.stock })}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
