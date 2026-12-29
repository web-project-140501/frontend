import type { LucideIcon } from 'lucide-react'
import styles from './Timeline.module.css'

export type TimelineStatus = 'done' | 'current' | 'upcoming' | 'error'

export type TimelineItem = {
  id: string
  title: string
  date?: string
  description?: string
  status?: TimelineStatus
  icon?: LucideIcon
}

type TimelineProps = {
  items: TimelineItem[]
  label?: string
  // Shows the step number in each step that has no icon.
  numbered?: boolean
  className?: string
}

export function Timeline({ items, label, numbered = false, className = '' }: TimelineProps) {
  if (items.length === 0) return null

  const hasIcons = items.some((item) => item.icon)

  return (
    <ol
      aria-label={label}
      className={`${styles.timeline} ${numbered ? styles.numbered : ''} ${hasIcons ? styles.withIcons : ''} ${className}`}
    >
      {items.map((item, index) => {
        const status = item.status ?? 'done'
        const Icon = item.icon

        return (
          <li
            key={item.id}
            aria-current={status === 'current' ? 'step' : undefined}
            className={`${styles.item} ${styles[status]}`}
          >
            <span aria-hidden="true" className={styles.marker}>
              {Icon && <Icon size={16} />}
              {!Icon && numbered && (index + 1).toLocaleString('fa-IR')}
            </span>
            <div className={styles.content}>
              <div className={styles.header}>
                <p className={styles.title}>{item.title}</p>
                {item.date && <span className={styles.date}>{item.date}</span>}
              </div>
              {item.description && <p className={styles.description}>{item.description}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
