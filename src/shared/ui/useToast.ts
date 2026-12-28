import { createContext, useContext } from 'react'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

export type ToastOptions = {
  title?: string
  description: string
  variant?: ToastVariant
  durationMs?: number
}

export type ToastItem = ToastOptions & {
  id: string
}

export type ToastContextValue = {
  toast: (options: ToastOptions) => string
  dismiss: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

// Apart from the functions, so a new toast redraws only the list and not every useToast.
export const ToastItemsContext = createContext<ToastItem[]>([])

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
