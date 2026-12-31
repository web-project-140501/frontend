import { toEnglishDigits } from '@/shared/utils/digits'
import type { ProductFilters } from '../api/productsApi'

export const pageSize = 10

function parseAmount(text: string) {
  if (!text.trim()) return undefined
  if (!/^[0-9۰-۹٠-٩]+$/.test(text.trim())) return NaN
  return Number(toEnglishDigits(text))
}

export function readRange(from: string, to: string) {
  const min = parseAmount(from)
  const max = parseAmount(to)
  const errors: { min?: string; max?: string } = {}
  const message = 'یک عدد صحیح نامنفی وارد کنید.'
  if (min !== undefined && !Number.isSafeInteger(min)) errors.min = message
  if (max !== undefined && !Number.isSafeInteger(max)) errors.max = message
  if (!errors.min && !errors.max && min !== undefined && max !== undefined && max < min)
    errors.max = 'حداکثر قیمت نباید کمتر از حداقل باشد.'
  return { min, max, errors }
}

export function readCatalog(params: URLSearchParams): ProductFilters {
  const order = params.get('order')
  const page = parseAmount(params.get('page') ?? '')
  const range = readRange(params.get('min') ?? '', params.get('max') ?? '')
  const invalid = range.errors.min || range.errors.max
  return {
    q: params.get('q')?.trim() || undefined,
    category_id: params.get('category') || undefined,
    min_price: invalid ? undefined : range.min,
    max_price: invalid ? undefined : range.max,
    ordering:
      order === 'price' || order === '-price' || order === '-created_at' ? order : undefined,
    page: page && Number.isSafeInteger(page) ? page : 1,
    page_size: pageSize,
  }
}

// Preserve the other list settings when changing one control.
export function updateCatalog(
  params: URLSearchParams,
  changes: Record<string, string | number | undefined>,
) {
  const next = new URLSearchParams(params)
  next.delete('page')
  for (const [name, value] of Object.entries(changes)) {
    if (value === undefined || value === '' || (name === 'page' && value === 1)) next.delete(name)
    else next.set(name, String(value))
  }
  return next
}
