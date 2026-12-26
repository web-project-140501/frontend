// The answer for a long list. Django REST Framework sends the same shape in phase 2.
export type Page<T> = {
  count: number
  results: T[]
}
