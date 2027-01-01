import { X } from 'lucide-react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Product, ProductVariant } from '@/shared/types/models'
import { Toman } from '@/shared/ui/Toman'
import type { ComparisonItem } from '../api/productsApi'
import { ComparisonStrip } from './ComparisonStrip'
import styles from './ComparisonTable.module.css'

type Props = { items: ComparisonItem[]; differencesOnly: boolean; onRemove: (id: string) => void }

function stock(count: number) {
  return (
    <span
      className={styles.stock}
      data-stock={count === 0 ? 'none' : count === 1 ? 'last' : 'available'}
    >
      {count > 0 ? count.toLocaleString('fa-IR') + ' عدد موجود' : 'ناموجود'}
    </span>
  )
}

function modelColor(product: Product, variant: ProductVariant) {
  return product.colors?.find(({ name }) => name === variant.options?.color)?.hex
}

// Compare what the shopper sees, independent of product IDs and model order.
function modelValues({ product }: ComparisonItem) {
  return JSON.stringify(
    product.variants.map((v) => [v.name, modelColor(product, v), v.price, v.stock]).sort(),
  )
}

function model(product: Product, variant: ProductVariant) {
  const color = modelColor(product, variant)
  return (
    <span className={styles.model}>
      {color && (
        <span aria-hidden="true" className={styles.swatch} style={{ backgroundColor: color }} />
      )}
      <bdi>{variant.name}</bdi>
    </span>
  )
}

export function ComparisonTable({ items, onRemove, differencesOnly }: Props) {
  const viewport = useRef<HTMLDivElement>(null)
  function row(
    label: string,
    value: (item: ComparisonItem) => unknown,
    cell: (item: ComparisonItem) => ReactNode,
  ) {
    if (differencesOnly && new Set(items.map(value)).size < 2) return null
    return (
      <tr key={label}>
        <th scope="row">{label}</th>
        {items.map((item) => (
          <td key={item.product.id} className={item.difference === 0 ? styles.lowest : undefined}>
            {cell(item)}
          </td>
        ))}
      </tr>
    )
  }
  const rows = [
    row(
      'قیمت',
      (item) => item.variant?.price,
      ({ variant }) =>
        variant ? (
          <strong>
            <Toman amount={variant.price} />
          </strong>
        ) : (
          'بدون قیمت'
        ),
    ),
    row(
      'اختلاف با کمترین قیمت',
      (item) => item.difference,
      ({ difference }) =>
        difference === null ? (
          '—'
        ) : difference === 0 ? (
          <strong className={styles.best}>کمترین قیمت</strong>
        ) : (
          <>
            <Toman amount={difference} /> بیشتر
          </>
        ),
    ),
    row(
      'مدل روی کارت',
      ({ product, variant }) =>
        variant && JSON.stringify([variant.name, modelColor(product, variant)]),
      ({ product, variant }) => (variant ? model(product, variant) : 'بدون مدل'),
    ),
    row(
      'موجودی این مدل',
      (item) => item.variant?.stock ?? 0,
      ({ variant }) => stock(variant?.stock ?? 0),
    ),
    row(
      'فروشنده',
      (item) => item.product.seller_name,
      ({ product }) => product.seller_name,
    ),
    row('همهٔ مدل‌ها', modelValues, ({ product }) =>
      product.variants.length ? (
        <ul>
          {product.variants.map((v) => (
            <li key={v.id}>
              {model(product, v)}
              <Toman amount={v.price} />
              {stock(v.stock)}
            </li>
          ))}
        </ul>
      ) : (
        'بدون مدل'
      ),
    ),
  ].filter(Boolean)
  return (
    <div className={styles.frame} style={{ '--count': items.length } as CSSProperties}>
      <ComparisonStrip
        items={items}
        onRemove={onRemove}
        viewport={viewport}
        onPan={(offset) => {
          if (viewport.current) viewport.current.scrollLeft = offset
        }}
      />
      <div
        ref={viewport}
        className={styles.scroll}
        role="region"
        aria-label="جدول مقایسه"
        tabIndex={0}
      >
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
          <tbody>{rows}</tbody>
        </table>
      </div>
      {!rows.length && (
        <p role="status" className={styles.same}>
          در مشخصات این کالاها تفاوتی نیست.
        </p>
      )}
    </div>
  )
}
