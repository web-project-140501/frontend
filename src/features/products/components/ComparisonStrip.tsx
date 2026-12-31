import { X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router'
import { Toman } from '@/shared/ui/Toman'
import type { ComparisonItem } from '../api/productsApi'
import styles from './ComparisonStrip.module.css'

type Props = {
  items: ComparisonItem[]
  onRemove: (id: string) => void
  viewport: RefObject<HTMLDivElement | null>
}

// In a narrow column keep the model number rather than a truncated category name.
function shortTitle(title: string) {
  return title.match(/[A-Za-z][A-Za-z0-9 +.-]*$/)?.[0] ?? title
}

// The strip is outside the horizontal scroller so it can stick to the page vertically.
export function ComparisonStrip({ items, onRemove, viewport }: Props) {
  const anchor = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const table = viewport.current!
    const heading = table.querySelector('thead')!
    const position = anchor.current!
    function measure() {
      const top = position.getBoundingClientRect().top
      setVisible(
        heading.getBoundingClientRect().bottom < top && table.getBoundingClientRect().bottom > top,
      )
    }
    function align() {
      if (strip.current) strip.current.scrollLeft = table.scrollLeft
    }
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(heading)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    table.addEventListener('scroll', align)
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      table.removeEventListener('scroll', align)
    }
  }, [viewport])

  useLayoutEffect(() => {
    if (visible && strip.current && viewport.current)
      strip.current.scrollLeft = viewport.current.scrollLeft
  }, [visible, viewport, items])

  return (
    <div className={styles.anchor} ref={anchor}>
      {visible && (
        <div
          className={styles.strip}
          ref={strip}
          role="group"
          aria-label="خلاصهٔ مقایسه"
          onScroll={(e) => {
            if (viewport.current) viewport.current.scrollLeft = e.currentTarget.scrollLeft
          }}
        >
          <div className={styles.columns}>
            <span>کالاها</span>
            {items.map(({ product, variant }) => (
              <div key={product.id} className={styles.item}>
                <Link
                  to={'/products/' + product.id}
                  title={product.title}
                  aria-label={product.title}
                >
                  <img
                    src={product.images[0] || '/product-placeholder.svg'}
                    alt=""
                    width={36}
                    height={36}
                  />
                  <bdi>{shortTitle(product.title)}</bdi>
                  {variant ? <Toman amount={variant.price} /> : 'بدون قیمت'}
                </Link>
                <button
                  type="button"
                  aria-label={'حذف ' + product.title + ' از مقایسه'}
                  onClick={() => onRemove(product.id)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
