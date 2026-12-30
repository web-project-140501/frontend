import type { ProductVariant } from '@/shared/types/models'
import { optionTypes, type OptionType } from '@/shared/types/options'

// Keeps the choices of the lower rows, from top to bottom, as far as they exist.
// Then a variant in stock comes first.
function pickVariant(matches: ProductVariant[], lower: OptionType[], selected: ProductVariant) {
  let left = matches
  for (const type of lower) {
    const same = left.filter(({ options }) => options?.[type] === selected.options?.[type])
    if (same.length) left = same
  }
  return left.find(({ stock }) => stock > 0) ?? left[0]
}

// Returns the rows of choices for the product page. The first row shows everything, and each
// other row only what exists for the choices above it, for any number of rows.
// Returns nothing when there are no options. Then the page lists the full names.
export function getOptionRows(variants: ProductVariant[], selected: ProductVariant) {
  const types = optionTypes.filter((type) => selected.options?.[type])
  if (!types.length) return []

  let available = variants
  return types.map((type, index) => {
    const current = selected.options?.[type] ?? ''
    const inRow = available
    available = inRow.filter(({ options }) => options?.[type] === current)

    const values = [...new Set(inRow.map(({ options }) => options?.[type] ?? ''))]
    return {
      type,
      selected: current,
      values: values.map((value) => {
        const matches = inRow.filter(({ options }) => options?.[type] === value)
        return {
          value,
          variantId: pickVariant(matches, types.slice(index + 1), selected).id,
          soldOut: matches.every(({ stock }) => stock <= 0),
        }
      }),
    }
  })
}
