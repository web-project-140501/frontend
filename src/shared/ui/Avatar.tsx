import { useState } from 'react'
import styles from './Avatar.module.css'

type AvatarProps = {
  name: string
  src?: string | null
  className?: string
}

/** The person's photo, or the first letter of the name when there is no photo or it fails. */
export function Avatar({ name, src, className = '' }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showsPhoto = Boolean(src) && src !== failedSrc

  return (
    <span role="img" aria-label={name} className={`${styles.avatar} ${className}`}>
      {showsPhoto ? (
        <img
          src={src ?? undefined}
          alt=""
          onError={() => setFailedSrc(src ?? null)}
          className={styles.photo}
        />
      ) : (
        Array.from(name.trim())[0]
      )}
    </span>
  )
}
