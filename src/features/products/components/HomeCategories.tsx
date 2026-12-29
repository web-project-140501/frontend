import { Armchair, ChevronLeft, Headphones, Shapes, Shirt, Smartphone } from 'lucide-react'
import { Link } from 'react-router'
import type { Category } from '@/shared/types/models'
import styles from './HomeCategories.module.css'

const icons = new Map([
  ['mobile', Smartphone],
  ['audio', Headphones],
  ['clothing', Shirt],
  ['home', Armchair],
])

export function HomeCategories({
  categories,
  selected,
}: {
  categories: Category[]
  selected?: string
}) {
  return (
    <nav className={styles.categories} aria-label="دسته‌بندی کالاها">
      {categories.map(({ id, name }) => {
        const Icon = icons.get(id) ?? Shapes
        return (
          <Link
            key={id}
            to={'/?category=' + encodeURIComponent(id)}
            preventScrollReset
            aria-current={selected === id ? 'page' : undefined}
          >
            <span>
              <Icon size={20} aria-hidden="true" />
            </span>
            {name}
            <ChevronLeft className={styles.chevron} size={16} aria-hidden="true" />
          </Link>
        )
      })}
    </nav>
  )
}
