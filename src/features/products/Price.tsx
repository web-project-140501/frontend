import styles from './Price.module.css'

type PriceProps = {
  amount: number
  originalAmount: number | null
}

function formatToman(amount: number) {
  return `${amount.toLocaleString('fa-IR')} تومان`
}

export function Price({ amount, originalAmount }: PriceProps) {
  return (
    <p className={styles.price}>
      {originalAmount !== null && (
        <>
          <span className="visually-hidden">قیمت پیش از تخفیف: </span>
          <del className={styles.original}>{formatToman(originalAmount)}</del>
          <span className="visually-hidden">قیمت با تخفیف: </span>
        </>
      )}
      <strong className={styles.current}>{formatToman(amount)}</strong>
    </p>
  )
}
