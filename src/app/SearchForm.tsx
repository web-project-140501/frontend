import { Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import styles from './SearchForm.module.css'

// Opens the product list with the search text in the address, such as /products?q=هدفون
export function SearchForm() {
  const navigate = useNavigate()

  function search(formData: FormData) {
    const text = String(formData.get('q')).trim()
    navigate(text ? `/products?q=${encodeURIComponent(text)}` : '/products')
  }

  return (
    <form role="search" action={search} className={styles.form}>
      <input
        type="search"
        name="q"
        aria-label="جستجوی کالا"
        placeholder="جستجوی کالا"
        className={styles.input}
      />
      <button type="submit" aria-label="جستجو" className={styles.button}>
        <Search size={20} aria-hidden="true" />
      </button>
    </form>
  )
}
