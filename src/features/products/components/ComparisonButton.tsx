import { Scale } from 'lucide-react'
import { Tooltip } from '@/shared/ui/Tooltip'
import styles from './ComparisonButton.module.css'

type Props = {
  title: string
  selected: boolean
  full: boolean
  onToggle: () => void
}

export function ComparisonButton({ title, selected, full, onToggle }: Props) {
  const blocked = full && !selected
  const hint = blocked
    ? 'حداکثر چهار کالا قابل مقایسه است'
    : selected
      ? 'حذف از مقایسه'
      : 'افزودن به مقایسه'

  return (
    <Tooltip text={hint}>
      <button
        type="button"
        className={styles.button}
        aria-label={'مقایسهٔ ' + title}
        aria-pressed={selected}
        aria-disabled={blocked}
        onClick={(event) => {
          // Keep the limit explanation reachable by keyboard even when selection is full.
          if (blocked) return
          if (!selected) event.currentTarget.scrollIntoView?.({ block: 'nearest' })
          onToggle()
        }}
      >
        <Scale size={18} aria-hidden="true" />
      </button>
    </Tooltip>
  )
}
