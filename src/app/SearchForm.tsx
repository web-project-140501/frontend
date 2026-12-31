import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { SearchSuggestions } from '@/features/products/components/SearchSuggestions'
import { searchable } from '@/features/products/utils/productSearch'
import styles from './SearchForm.module.css'

// Opens the product list with the search text in the address, such as /products?q=هدفون
export function SearchForm() {
  const navigate = useNavigate()
  const { pathname, search: currentSearch } = useLocation()
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const formRef = useRef<HTMLFormElement>(null)
  const [active, setActive] = useState(false)
  const [query, setQuery] = useState('')
  const term = text.trim()
  const visible = active && !!query && query === term

  useEffect(() => {
    if (!active || !searchable(term)) return
    const timer = window.setTimeout(() => setQuery(term), 250)
    return () => window.clearTimeout(timer)
  }, [term, active])

  useEffect(() => {
    if (!active) return
    // On touch screens a tap can blur the input before the result receives its click.
    function dismiss(event: PointerEvent | FocusEvent) {
      if (!formRef.current?.contains(event.target as Node)) setActive(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [active])

  function handleKey(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape' && active) {
      event.preventDefault()
      inputRef.current?.focus()
      setActive(false)
      return
    }
    if (!visible || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
    const links = Array.from(event.currentTarget.querySelectorAll('a'))
    if (!links.length) return
    event.preventDefault()
    const index = links.findIndex((link) => link === event.target)
    const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? links.length - 1 : index - 1
    const target = links[next] ?? inputRef.current
    target?.focus()
  }

  function resultsUrl() {
    // A new search resets filters, but the shopper can still compare across searches.
    const next = new URLSearchParams({ q: text.trim() })
    if (pathname === '/products' || pathname === '/compare') {
      for (const id of new URLSearchParams(currentSearch).getAll('compare'))
        next.append('compare', id)
    }
    return '/products?' + next.toString()
  }

  function reset() {
    setActive(false)
    setQuery('')
    setText('')
  }

  function search() {
    if (!searchable(term)) return
    navigate(resultsUrl())
    reset()
  }

  function clear() {
    reset()
    // The clear button disappears, so the focus goes back to the search box.
    inputRef.current?.focus()
  }

  return (
    <form ref={formRef} onKeyDown={handleKey} role="search" action={search} className={styles.form}>
      <button
        type="submit"
        aria-label="جستجو"
        disabled={!searchable(term)}
        className={styles.button}
      >
        <Search size={18} aria-hidden="true" />
      </button>
      <input
        ref={inputRef}
        type="search"
        value={text}
        onFocus={() => setActive(true)}
        onClick={() => setActive(true)}
        onChange={(event) => {
          setText(event.target.value)
          setActive(true)
        }}
        aria-label="جستجوی کالا"
        placeholder="جستجوی کالا"
        className={styles.input}
      />
      {text && (
        <button type="button" aria-label="پاک کردن جستجو" onClick={clear} className={styles.button}>
          <X size={18} aria-hidden="true" />
        </button>
      )}
      {visible && <SearchSuggestions query={query} resultsUrl={resultsUrl()} onChoose={reset} />}
    </form>
  )
}
