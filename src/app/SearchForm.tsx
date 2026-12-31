import { Search, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import styles from './SearchForm.module.css'

// Opens the product list with the search text in the address, such as /products?q=هدفون
export function SearchForm() {
  const navigate = useNavigate()
  const { pathname, search: currentSearch } = useLocation()
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function search() {
    // A new search resets filters, but the shopper can still compare across searches.
    const next = new URLSearchParams({ q: text.trim() })
    if (pathname === '/products' || pathname === '/compare') {
      for (const id of new URLSearchParams(currentSearch).getAll('compare'))
        next.append('compare', id)
    }
    navigate({ pathname: '/products', search: next.toString() })
    setText('')
  }

  function clear() {
    setText('')
    // The clear button disappears, so the focus goes back to the search box.
    inputRef.current?.focus()
  }

  return (
    <form role="search" action={search} className={styles.form}>
      <button type="submit" aria-label="جستجو" disabled={!text.trim()} className={styles.button}>
        <Search size={18} aria-hidden="true" />
      </button>
      <input
        ref={inputRef}
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="جستجوی کالا"
        placeholder="جستجوی کالا"
        className={styles.input}
      />
      {text && (
        <button type="button" aria-label="پاک کردن جستجو" onClick={clear} className={styles.button}>
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
