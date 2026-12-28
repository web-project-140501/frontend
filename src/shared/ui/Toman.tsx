import styles from './Toman.module.css'

type TomanProps = {
  amount: number
}

/** An amount of money with the toman symbol. Screen readers get the word instead. */
export function Toman({ amount }: TomanProps) {
  return (
    <span className={styles.toman}>
      {amount.toLocaleString('fa-IR')}
      <span className="visually-hidden"> تومان</span>
      <span aria-hidden="true" className={styles.symbol} />
    </span>
  )
}
