import type { ReactNode } from 'react'
import styles from './Table.module.css'

type TableProps = {
  label: string
  headers: string[]
  children: ReactNode
}

// Children are the rows: <tr><td>...</td></tr>
// On a phone the table scrolls sideways. tabIndex lets the keyboard scroll it too.
export function Table({ label, headers, children }: TableProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
