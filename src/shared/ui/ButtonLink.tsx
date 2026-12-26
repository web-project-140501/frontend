import { Link, type LinkProps } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = LinkProps & {
  variant?: 'primary' | 'secondary'
}

// A link that looks like a button.
export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <Link className={`${styles.button} ${styles[variant]} ${className}`} {...props} />
}
