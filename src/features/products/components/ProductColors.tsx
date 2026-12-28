import type { ProductColor } from '@/shared/types/models'
import styles from './ProductColors.module.css'

type ProductColorsProps = {
  colors: ProductColor[]
}

export function ProductColors({ colors }: ProductColorsProps) {
  if (colors.length === 0) return null

  return (
    <span
      role="img"
      aria-label={`رنگ‌ها: ${colors.map(({ name }) => name).join('، ')}`}
      className={styles.colors}
    >
      {colors.map(({ name, hex }) => (
        <span key={name} className={styles.color} style={{ backgroundColor: hex }} />
      ))}
    </span>
  )
}
