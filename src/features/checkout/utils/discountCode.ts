import type { DiscountCode } from '@/shared/types/models'
import { toEnglishDigits } from '@/shared/utils/digits'

// People may type small letters, spaces around the code or Persian digits.
export function normalizeCode(text: string) {
  return text
    .trim()
    .replace(/[۰-۹٠-٩]/g, toEnglishDigits)
    .toUpperCase()
}

// Returns why the code cannot be used now, or null when it is fine.
export function getCodeProblem(code: DiscountCode | undefined, itemsTotal: number): string | null {
  if (!code) return 'این کد تخفیف وجود ندارد.'
  if (!code.is_active) return 'این کد تخفیف غیرفعال است.'
  if (new Date(code.expires_at) <= new Date()) return 'مهلت این کد تخفیف تمام شده است.'
  if (code.used_count >= code.usage_limit) return 'ظرفیت استفاده از این کد تمام شده است.'
  if (itemsTotal < code.min_order_total) {
    const minimum = code.min_order_total.toLocaleString('fa-IR')
    return `این کد برای خرید از ${minimum} تومان به بالا است.`
  }
  return null
}
