import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import styles from './Carousel.module.css'

type CarouselProps = {
  label: string
  children: ReactNode[]
  showDots?: boolean
  showArrows?: boolean
  className?: string
}

export function Carousel({
  label,
  children,
  showDots = true,
  showArrows = true,
  className = '',
}: CarouselProps) {
  const slideCount = children.length
  const [activeIndex, setActiveIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])

  const safeIndex = slideCount > 0 ? Math.min(slideCount - 1, Math.max(0, activeIndex)) : 0

  useEffect(() => {
    const track = trackRef.current
    if (!track || slideCount <= 1 || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIndex: number | null = null
        let bestRatio = 0.5
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const rawIndex = entry.target.getAttribute('data-index')
            if (rawIndex !== null) {
              bestRatio = entry.intersectionRatio
              bestIndex = Number(rawIndex)
            }
          }
        }
        if (bestIndex !== null && Number.isInteger(bestIndex)) {
          setActiveIndex(bestIndex)
        }
      },
      { root: track, threshold: [0.5, 0.75, 1] },
    )

    for (const slide of slideRefs.current) {
      if (slide) observer.observe(slide)
    }

    return () => observer.disconnect()
  }, [slideCount])

  if (slideCount === 0) return null

  function goToSlide(nextIndex: number) {
    const clamped = Math.min(slideCount - 1, Math.max(0, nextIndex))
    setActiveIndex(clamped)
    const target = slideRefs.current[clamped]
    if (!target || typeof target.scrollIntoView !== 'function') return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    // scrollIntoView avoids browser-specific negative/positive RTL scrollLeft quirks.
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    // Controls inside a slide handle their own arrow and editing keys.
    if (event.target !== event.currentTarget) return

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goToSlide(safeIndex - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goToSlide(safeIndex + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goToSlide(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goToSlide(slideCount - 1)
    }
  }

  return (
    <section
      role="region"
      aria-roledescription="اسلایدشو"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`${styles.carousel} ${className}`}
    >
      <div className={styles.viewport}>
        {showArrows && slideCount > 1 && (
          <button
            type="button"
            aria-label="اسلاید قبلی"
            disabled={safeIndex === 0}
            onClick={() => goToSlide(safeIndex - 1)}
            className={`${styles.arrow} ${styles.prev}`}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}

        <div ref={trackRef} className={styles.track}>
          {children.map((slide, index) => (
            <div
              key={index}
              ref={(node) => {
                slideRefs.current[index] = node
              }}
              data-index={index}
              role="group"
              aria-roledescription="اسلاید"
              aria-label={`اسلاید ${(index + 1).toLocaleString('fa-IR')} از ${slideCount.toLocaleString('fa-IR')}`}
              className={styles.slide}
            >
              {slide}
            </div>
          ))}
        </div>

        {showArrows && slideCount > 1 && (
          <button
            type="button"
            aria-label="اسلاید بعدی"
            disabled={safeIndex === slideCount - 1}
            onClick={() => goToSlide(safeIndex + 1)}
            className={`${styles.arrow} ${styles.next}`}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {showDots && slideCount > 1 && (
        <div className={styles.dots} role="group" aria-label="انتخاب اسلاید">
          {children.map((_, index) => {
            const isActive = index === safeIndex
            return (
              <button
                key={index}
                type="button"
                aria-current={isActive ? 'true' : undefined}
                aria-label={`رفتن به اسلاید ${(index + 1).toLocaleString('fa-IR')}`}
                onClick={() => goToSlide(index)}
                className={`${styles.dot} ${isActive ? styles.activeDot : ''}`}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
