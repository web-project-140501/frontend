import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Toman } from '@/shared/ui/Toman'
import { useProducts } from '../api/useProducts'
import { getMainVariant } from '../utils/mainVariant'
import { splitTitle } from '../utils/productSearch'
import styles from './SearchSuggestions.module.css'

type Props = { query: string; resultsUrl: string; onChoose: () => void }

export function SearchSuggestions({ query, resultsUrl, onChoose }: Props) {
  const { data, isError } = useProducts({ q: query, page_size: 4 })
  return (
    <section aria-label="پیشنهادهای جستجو" className={styles.panel}>
      {!data && <p role="status">{isError ? 'پیشنهادها بارگذاری نشدند.' : 'در حال جستجو…'}</p>}
      {data?.count === 0 && <p role="status">کالایی پیدا نشد. نام کوتاه‌تری امتحان کنید.</p>}
      {data?.results.map((product) => {
        const [before, match, after] = splitTitle(product.title, query)
        const variant = getMainVariant(product)
        return (
          <Link
            key={product.id}
            to={'/products/' + product.id}
            onClick={onChoose}
            className={styles.item}
          >
            <img
              src={product.images[0] || '/product-placeholder.svg'}
              width={48}
              height={48}
              alt=""
            />
            <span>
              <bdi>
                {before}
                <mark>{match}</mark>
                {after}
              </bdi>
              {variant && variant.stock > 0 ? <Toman amount={variant.price} /> : 'ناموجود'}
            </span>
          </Link>
        )
      })}
      {(isError || !!data?.count) && (
        <Link to={resultsUrl} onClick={onChoose} className={styles.more}>
          مشاهدهٔ همهٔ نتایج
          {data && <span role="status">{data.count.toLocaleString('fa-IR')} کالا</span>}
          <ArrowLeft size={17} aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}
