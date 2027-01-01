function pad2(value: number) {
  return String(value).padStart(2, '0')
}

function parseDateParts(dateText: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText.trim())
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const check = new Date(year, month - 1, day)
  if (check.getFullYear() !== year || check.getMonth() !== month - 1 || check.getDate() !== day) {
    return null
  }
  return { year, month, day }
}

export function formatJalaliDate(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('fa-IR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
}

// Uses local date parts so positive UTC offsets (e.g. +03:30) never shift the day backward.
export function isoToLocalDateInput(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function localDateInputToStartIso(dateText: string, original?: string): string | null {
  if (original && isoToLocalDateInput(original) === dateText) return original
  const parts = parseDateParts(dateText)
  if (!parts) return null
  return new Date(parts.year, parts.month - 1, parts.day, 0, 0, 0, 0).toISOString()
}

export function localDateInputToEndIso(dateText: string, original?: string): string | null {
  if (original && isoToLocalDateInput(original) === dateText) return original
  const parts = parseDateParts(dateText)
  if (!parts) return null
  return new Date(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999).toISOString()
}
