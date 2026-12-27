import { User } from 'lucide-react'
import { useState } from 'react'
import styles from './Avatar.module.css'

export type AvatarSize = 'sm' | 'md' | 'lg'

type AvatarProps = {
  src?: string | null
  alt?: string
  name?: string
  size?: AvatarSize
  className?: string
}

const iconSizes: Record<AvatarSize, number> = {
  sm: 16,
  md: 20,
  lg: 26,
}

function getInitials(name?: string) {
  if (!name) return ''
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  // Separate initials with a space so Persian letters do not join into an unintended ligature.
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join(' ')
}

export function Avatar({ src, alt, name, size = 'md', className = '' }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src
  const initials = getInitials(name)
  const accessibleLabel = alt ?? name
  const isDecorative = alt === '' && !name

  return (
    <span
      role={!showImage && !isDecorative && accessibleLabel ? 'img' : undefined}
      aria-label={!showImage && !isDecorative ? accessibleLabel : undefined}
      aria-hidden={isDecorative ? true : undefined}
      className={`${styles.avatar} ${styles[size]} ${className}`}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={accessibleLabel ?? ''}
          onError={() => setFailedSrc(src ?? null)}
          className={styles.image}
        />
      ) : initials ? (
        <span aria-hidden="true" className={styles.initials}>
          {initials}
        </span>
      ) : (
        <User size={iconSizes[size]} aria-hidden="true" className={styles.icon} />
      )}
    </span>
  )
}
