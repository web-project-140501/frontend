import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useLocation } from 'react-router'

const openDelay = 100
// The preview stays when the mouse leaves only for a moment.
const closeDelay = 250

// Opens on hover, and closes on Escape or when the page changes.
// Touch screens and the keyboard use the link to the cart page.
export function useCartPreview() {
  const { key, pathname } = useLocation()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const isOpen = openKey === key && pathname !== '/cart'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      // Escape closes only the remove dialog while it is open.
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setOpenKey(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  function change(nextKey: string | null, delay: number) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpenKey(nextKey), delay)
  }

  return {
    isOpen,
    linkProps: {
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType !== 'touch') change(key, openDelay)
      },
      // The mouse only passed over the link.
      onPointerLeave: () => {
        if (!isOpen) window.clearTimeout(timer.current)
      },
    },
    // The preview is inside the header, so the way to it from the link does not close it.
    headerProps: {
      onPointerEnter: () => {
        if (isOpen) window.clearTimeout(timer.current)
      },
      onPointerLeave: () => change(null, closeDelay),
    },
  }
}
