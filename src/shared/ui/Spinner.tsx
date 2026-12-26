import styles from './Spinner.module.css'

export function Spinner({ label = 'در حال بارگذاری' }: { label?: string }) {
  return (
    <div role="status" className={styles.wrapper}>
      <span aria-hidden="true" className={styles.spinner} />
      <span className="visually-hidden">{label}</span>
    </div>
  )
}
