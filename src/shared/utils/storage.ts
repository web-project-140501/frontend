import { ApiError } from './ApiError'

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? fallback : (JSON.parse(saved) as T)
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

// Phase 1 only. Write synchronously so a failed step can restore previous values in reverse order.
// Missing keys matter: they tell readStorage to use the sample data.
export function writeStorageBatch(changes: Record<string, unknown>) {
  const saved: [string, string | null][] = []
  try {
    for (const [key, value] of Object.entries(changes)) {
      const previous = localStorage.getItem(key)
      writeStorage(key, value)
      saved.push([key, previous])
    }
  } catch {
    for (const [key, previous] of saved.reverse()) {
      if (previous === null) localStorage.removeItem(key)
      else localStorage.setItem(key, previous)
    }
    throw new ApiError('ذخیره انجام نشد. فضای مرورگر را بررسی کنید.')
  }
}
