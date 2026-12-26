import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/shared/ui/Button'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'

// Phase 1 only: empties the browser storage, so the site shows the mock data again.
export function ResetDemoData() {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)

  function reset() {
    localStorage.clear()
    queryClient.resetQueries()
    setIsOpen(false)
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        بازنشانی دادهٔ نمونه
      </Button>
      {isOpen && (
        <ConfirmDialog
          title="بازنشانی دادهٔ نمونه"
          description="سبد خرید و همهٔ تغییرهای شما در این مرورگر پاک می‌شود و از حساب خارج می‌شوید."
          confirmLabel="بازنشانی"
          onConfirm={reset}
          onCancel={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
