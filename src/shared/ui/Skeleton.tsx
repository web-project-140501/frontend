import type { CSSProperties } from 'react'
import styles from './Skeleton.module.css'

export type SkeletonVariant = 'text' | 'rect' | 'circle'

type SkeletonProps = {
  variant?: SkeletonVariant
  width?: string | number
  height?: string | number
  lines?: number
  className?: string
}

function toCssSize(value?: string | number): string | undefined {
  if (value === undefined) return undefined
  return typeof value === 'number' ? `${value}px` : value
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  className = '',
}: SkeletonProps) {
  const inlineStyle: CSSProperties = {
    inlineSize: toCssSize(width),
    blockSize: toCssSize(height),
  }

  if (variant === 'text' && lines > 1) {
    const lineCount = Math.max(1, Math.trunc(lines))

    return (
      <div
        aria-hidden="true"
        className={`${styles.lines} ${className}`}
        style={width !== undefined ? { inlineSize: toCssSize(width) } : undefined}
      >
        {Array.from({ length: lineCount }, (_, index) => {
          const isLast = index === lineCount - 1
          return (
            <span
              key={index}
              className={`${styles.skeleton} ${styles.text} ${isLast ? styles.lastLine : ''}`}
              style={height !== undefined ? { blockSize: toCssSize(height) } : undefined}
            />
          )
        })}
      </div>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${styles.skeleton} ${styles[variant]} ${className}`}
      style={inlineStyle}
    />
  )
}
