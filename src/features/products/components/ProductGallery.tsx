import { Images } from 'lucide-react'
import { Carousel } from '@/shared/ui/Carousel'
import styles from './ProductGallery.module.css'

type ProductGalleryProps = {
  title: string
  images: string[]
}

const placeholder = '/product-placeholder.svg'

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const photos = images.length ? images : [placeholder]
  // A counter keeps long galleries from wrapping rows of dots on small screens.
  const showCounter = photos.length > 8
  const slides = photos.map((src, index) => (
    <figure key={src}>
      <img
        src={src}
        alt={photos.length === 1 ? title : `${title}، تصویر ${(index + 1).toLocaleString('fa-IR')}`}
        loading={index === 0 ? 'eager' : 'lazy'}
        onError={({ currentTarget }) => {
          if (currentTarget.getAttribute('src') !== placeholder) currentTarget.src = placeholder
        }}
        className={styles.image}
      />
      {showCounter && (
        <figcaption className={styles.counter} aria-hidden="true">
          <Images size={16} />
          {(index + 1).toLocaleString('fa-IR')} از {photos.length.toLocaleString('fa-IR')}
        </figcaption>
      )}
    </figure>
  ))

  return (
    <div className={styles.gallery}>
      {slides.length === 1 ? (
        slides[0]
      ) : (
        <Carousel label="تصاویر کالا" showDots={!showCounter}>
          {slides}
        </Carousel>
      )}
    </div>
  )
}
