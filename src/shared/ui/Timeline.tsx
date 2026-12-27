import styles from './Timeline.module.css'

export type TimelineStatus = 'done' | 'current' | 'upcoming' | 'error'

export type TimelineItem = {
  id: string
  title: string
  date?: string
  description?: string
  status?: TimelineStatus
}

type TimelineProps = {
  items: TimelineItem[]
  label?: string
  className?: string
}

export function Timeline({ items, label, className = '' }: TimelineProps) {
  if (items.length === 0) return null

  return (
    <ol aria-label={label} className={`${styles.timeline} ${className}`}>
      {items.map((item) => {
        const status = item.status ?? 'done'

        return (
          <li
            key={item.id}
            aria-current={status === 'current' ? 'step' : undefined}
            className={`${styles.item} ${styles[status]}`}
          >
            <span aria-hidden="true" className={styles.dot} />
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
