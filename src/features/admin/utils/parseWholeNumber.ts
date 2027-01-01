import { toEnglishDigits } from '@/shared/utils/digits'

export function parseWholeNumber(raw: string, allowGrouping = false): number {
  const text = raw.trim()
  // Validate before toEnglishDigits strips non-digits, so "2,5" never becomes 25.
  const grouped = allowGrouping && /^[0-9۰-۹٠-٩]{1,3}(?:[,٬][0-9۰-۹٠-٩]{3})+$/.test(text)
  if (!grouped && !/^[0-9۰-۹٠-٩]+$/.test(text)) return Number.NaN
  return Number(toEnglishDigits(text))
}
