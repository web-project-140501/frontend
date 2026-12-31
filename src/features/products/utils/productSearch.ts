import { toEnglishDigits } from '@/shared/utils/digits'

export function searchable(text: string) {
  return text
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, toEnglishDigits)
    .replace(/[\s\u200c]/g, '')
}

// Map a normalized match back to the title, preserving its original spelling and spacing.
export function splitTitle(title: string, query: string) {
  const term = searchable(query)
  const start = searchable(title).indexOf(term)
  if (!term || start === -1) return [title, '', '']

  const offsets: number[] = []
  for (let i = 0; i < title.length; i++) {
    if (searchable(title[i])) offsets.push(i)
  }
  const from = offsets[start]
  const to = offsets[start + term.length - 1] + 1
  return [title.slice(0, from), title.slice(from, to), title.slice(to)]
}
