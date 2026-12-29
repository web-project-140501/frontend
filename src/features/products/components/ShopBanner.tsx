import { ArrowLeft } from 'lucide-react'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import styles from './ShopBanner.module.css'

export function ShopBanner() {
  return (
    <div className={styles.banner}>
      <div className={styles.copy}>
        <h1>
          تازه‌های <span>بلوما</span>
        </h1>
        <p>از موبایل و هدفون تا پوشاک و لوازم خانه</p>
        <ButtonLink to="/#new" className={styles.action}>
          دیدن تازه‌ها <ArrowLeft size={18} aria-hidden="true" />
        </ButtonLink>
      </div>
      <div className={styles.art} aria-hidden="true">
        <img className={styles.phone} src="/product-images/galaxy-a07/5.webp" alt="" />
        <img className={styles.speaker} src="/product-images/jbl-go-5/8.webp" alt="" />
        <img className={styles.buds} src="/product-images/anker-r50i/1.webp" alt="" />
      </div>
    </div>
  )
}
