import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import styles from './Carousel.module.css'

type CarouselProps = {
  label: string
  children: ReactNode[]
  index?: number
  onIndexChange?: (index: number) => void
  showDots?: boolean
  showArrows?: boolean
  arrowsOnHover?: boolean
  className?: string
}

export function Carousel({
  label,
  children,
  index,
  onIndexChange,
  showDots = true,
  showArrows = true,
  arrowsOnHover = false,
  className = '',
}: CarouselProps) {
  const slideCount = children.length
  const [localIndex, setLocalIndex] = useState(0)
  const safeIndex = Math.min(slideCount - 1, Math.max(0, index ?? localIndex))
  const regionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const settleTimer = useRef<number | undefined>(undefined)
  const firstRender = useRef(true)

  // Wait until a parent dialog has opened before measuring the track.
  useEffect(() => {
    const track = trackRef.current
    const target = track?.children[safeIndex]
    const first = track?.firstElementChild
    if (!track || !(target instanceof HTMLElement) || !(first instanceof HTMLElement)) return
    // Move only the track, so a new photo never moves the page itself.
    const left = target.offsetLeft - first.offsetLeft
    if (Math.abs(left - track.scrollLeft) > 1) {
      track.scrollTo({ left, behavior: firstRender.current ? 'instant' : 'auto' })
    }
    firstRender.current = false
    return () => window.clearTimeout(settleTimer.current)
  }, [safeIndex])

  if (!slideCount) return null

  function goToSlide(nextIndex: number) {
    const next = Math.min(slideCount - 1, Math.max(0, nextIndex))
    if (next === safeIndex) return
    if (index === undefined) setLocalIndex(next)
    onIndexChange?.(next)
  }

  // A swipe changes the selection only after scrolling settles. Intermediate
  // slides must not overwrite the destination of rapid arrow presses.
  function handleScroll() {
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => {
      const track = trackRef.current
      if (!track?.clientWidth) return
      goToSlide(Math.round(Math.abs(track.scrollLeft) / track.clientWidth))
    }, 120)
  }

  function step(delta: number) {
    const next = safeIndex + delta
    if (next === 0 || next === slideCount - 1) regionRef.current?.focus({ preventScroll: true })
    goToSlide(next)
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
      ref={regionRef}
      role="region"
      aria-roledescription="اسلایدشو"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`${styles.carousel} ${arrowsOnHover ? styles.arrowsOnHover : ''} ${className}`}
    >
      <div className={styles.viewport}>
        {showArrows && slideCount > 1 && (
          <button
            type="button"
            aria-label="اسلاید قبلی"
            disabled={safeIndex === 0}
            onClick={() => step(-1)}
            className={`${styles.arrow} ${styles.prev}`}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}

        <div ref={trackRef} tabIndex={-1} onScroll={handleScroll} className={styles.track}>
          {children.map((slide, index) => (
            <div
              key={index}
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
            onClick={() => step(1)}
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
