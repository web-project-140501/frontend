import { Expand, Images } from 'lucide-react'
import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { Carousel } from '@/shared/ui/Carousel'
import { Dialog } from '@/shared/ui/Dialog'
import styles from './ProductGallery.module.css'

type ProductGalleryProps = {
  title: string
  images: string[]
}

const placeholder = '/product-placeholder.svg'

function replaceBrokenImage({ currentTarget }: SyntheticEvent<HTMLImageElement>) {
  if (currentTarget.getAttribute('src') !== placeholder) currentTarget.src = placeholder
}

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  const zoom = useRef<HTMLButtonElement>(null)
  const current = Math.min(index, images.length - 1)
  const multiple = images.length > 1

  function closeViewer() {
    setExpanded(false)
    // The active photo may have changed while the dialog was open.
    requestAnimationFrame(() => zoom.current?.focus({ preventScroll: true }))
  }

  useEffect(() => {
    const list = strip.current
    const thumb = list?.children[current]
    if (!list || !thumb) return
    const box = list.getBoundingClientRect()
    const item = thumb.getBoundingClientRect()
    if (item.left < box.left || item.right > box.right) {
      list.scrollBy?.({ left: item.left - box.left - (box.width - item.width) / 2 })
    }
  }, [current])

  // The arrow keys work anywhere in the large view, not only when the carousel has focus.
  useEffect(() => {
    if (!expanded) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const next = current + (event.key === 'ArrowLeft' ? 1 : -1)
      if (next >= 0 && next < images.length) setIndex(next)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [expanded, current, images.length])

  if (!images.length) return <img className={styles.gallery} src={placeholder} alt={title} />

  function photos(large: boolean) {
    const slides = images.map((src, i) => {
      const number = (i + 1).toLocaleString('fa-IR')
      const image = (
        <img
          key={src}
          src={src}
          className={large ? styles.large : styles.image}
          alt={multiple ? `${title}، تصویر ${number}` : title}
          loading={i === current ? 'eager' : 'lazy'}
          onError={replaceBrokenImage}
        />
      )
      if (large) return image
      return (
        <button
          key={src}
          type="button"
          className={styles.zoom}
          ref={i === current ? zoom : undefined}
          tabIndex={i === current ? 0 : -1}
          aria-label={`بزرگ‌نمایی عکس ${number}`}
          onClick={() => setExpanded(true)}
        >
          {image}
          <Expand size={18} aria-hidden="true" />
        </button>
      )
    })
    return multiple ? (
      <Carousel
        label="تصاویر کالا"
        showDots={false}
        arrowsOnHover
        index={current}
        onIndexChange={setIndex}
      >
        {slides}
      </Carousel>
    ) : (
      slides[0]
    )
  }

  const counter = multiple && (
    <p className={styles.counter} aria-live="polite" aria-atomic="true">
      <Images size={16} aria-hidden="true" />
      <span>
        {(current + 1).toLocaleString('fa-IR')} از {images.length.toLocaleString('fa-IR')}
      </span>
    </p>
  )

  return (
    <div className={styles.gallery}>
      {photos(false)}
      {counter}
      {multiple && (
        <div ref={strip} className={styles.strip} role="group" aria-label="عکس‌های کوچک">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              tabIndex={i === current ? 0 : -1}
              aria-label={`نمایش عکس ${(i + 1).toLocaleString('fa-IR')}`}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => setIndex(i)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                event.preventDefault()
                const next = i + (event.key === 'ArrowLeft' ? 1 : -1)
                const button = strip.current?.children[next]
                if (button instanceof HTMLButtonElement) {
                  button.focus({ preventScroll: true })
                  setIndex(next)
                }
              }}
            >
              <img src={src} alt="" loading="lazy" onError={replaceBrokenImage} />
            </button>
          ))}
        </div>
      )}
      {expanded && (
        <Dialog title={title} size="lg" onClose={closeViewer} className={styles.viewer}>
          {photos(true)}
          {counter}
        </Dialog>
      )}
    </div>
  )
}
