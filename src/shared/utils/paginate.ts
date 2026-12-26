import type { Page } from '@/shared/types/api'

// Phase 1 only: cuts one page out of a full list. The server does this in phase 2.
export function paginate<T>(items: T[], page = 1, pageSize = 12): Page<T> {
  const start = (page - 1) * pageSize
  return { count: items.length, results: items.slice(start, start + pageSize) }
}
