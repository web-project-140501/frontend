import { X } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/shared/ui/Badge'
import { Toman } from '@/shared/ui/Toman'
import type { ComparisonItem } from '../api/productsApi'
import styles from './ComparisonTable.module.css'

type Props = { items: ComparisonItem[]; onRemove: (id: string) => void }

function stock(count: number) {
  return count > 0 ? (
    <Badge variant="success">{count.toLocaleString('fa-IR')} عدد موجود</Badge>
  ) : (
    <Badge variant="danger">ناموجود</Badge>
  )
}

export function ComparisonTable({ items, onRemove }: Props) {
  function row(label: string, cell: (item: ComparisonItem) => ReactNode) {
    return (
      <tr>
        <th scope="row">{label}</th>
        {items.map((item) => (
          <td key={item.product.id} className={item.difference === 0 ? styles.lowest : undefined}>
            {cell(item)}
          </td>
        ))}
      </tr>
    )
  }
  return (
    <div className={styles.frame} style={{ '--count': items.length } as CSSProperties}>
      <div className={styles.scroll} role="region" aria-label="جدول مقایسه" tabIndex={0}>
        <table aria-label="مقایسهٔ کالاها">
          <thead>
            <tr>
              <th scope="col">مشخصات</th>
              {items.map(({ product, difference }) => (
                <th
                  key={product.id}
                  scope="col"
                  className={difference === 0 ? styles.lowest : undefined}
                >
                  <Link to={'/products/' + product.id}>
                    <img src={product.images[0] || '/product-placeholder.svg'} alt="" />
                    {product.title}
                  </Link>
                  <button
                    type="button"
                    aria-label={'حذف ' + product.title + ' از مقایسه'}
                    onClick={() => onRemove(product.id)}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row('قیمت', ({ variant }) =>
              variant ? (
                <strong>
                  <Toman amount={variant.price} />
                </strong>
              ) : (
                'بدون قیمت'
              ),
            )}
            {row('اختلاف با کمترین قیمت', ({ difference }) =>
              difference === null ? (
                '—'
              ) : difference === 0 ? (
                <strong className={styles.best}>کمترین قیمت</strong>
              ) : (
                <>
                  <Toman amount={difference} /> بیشتر
                </>
              ),
            )}
            {row('مدل روی کارت', ({ variant }) => variant?.name ?? 'بدون مدل')}
            {row('موجودی این مدل', ({ variant }) => stock(variant?.stock ?? 0))}
            {row('فروشنده', ({ product }) => product.seller_name)}
            {row('همهٔ مدل‌ها', ({ product }) =>
              product.variants.length ? (
                <ul>
                  {product.variants.map((v) => (
                    <li key={v.id}>
                      <bdi>{v.name}</bdi>
                      <Toman amount={v.price} />
                      {stock(v.stock)}
                    </li>
                  ))}
                </ul>
              ) : (
                'بدون مدل'
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
