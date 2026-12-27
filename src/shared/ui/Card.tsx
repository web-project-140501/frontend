import type { ComponentProps } from 'react'
import styles from './Card.module.css'

type CardProps = ComponentProps<'div'> & {
  as?: 'div' | 'section' | 'article'
}

export function Card({ as: Tag = 'div', className = '', ...props }: CardProps) {
  return <Tag className={`${styles.card} ${className}`} {...props} />
}
