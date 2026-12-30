import type { ProductColor, ProductVariant } from '@/shared/types/models'
import { optionLabels, optionTypes } from '@/shared/types/options'

type Options = ProductVariant['options']

// Removes the empty choices. Returns nothing when no choice is left.
export function cleanOptions(options: Options): Options {
  const filled = optionTypes.flatMap((type) => {
    const value = options?.[type]?.trim()
    return value ? [[type, value]] : []
  })
  return filled.length ? Object.fromEntries(filled) : undefined
}

// The product page needs the same types in every variant, no two alike variants, and only the
// colors of the product. Returns the errors by the name of the form field.
export function getOptionErrors(variants: { options?: Options }[], colors: ProductColor[]) {
  const errors: Record<string, string> = {}
  const colorNames = colors.map(({ name }) => name.trim())
  colorNames.forEach((name, index) => {
    if (name && colorNames.indexOf(name) < index) {
      errors[`colors.${index}.name`] = 'این رنگ را قبلاً اضافه کرده‌اید.'
    }
  })

  const choices = variants.map(({ options }) => cleanOptions(options))
  const usedTypes = optionTypes.filter((type) => choices.some((options) => options?.[type]))
  const seen = new Set<string>()

  choices.forEach((options, index) => {
    const missing = usedTypes.filter((type) => !options?.[type])
    for (const type of missing) {
      errors[`variants.${index}.${type}`] =
        `${optionLabels[type]} را برای همهٔ گونه‌ها مشخص کنید یا برای همه خالی بگذارید.`
    }
    if (options?.color && !colorNames.includes(options.color)) {
      errors[`variants.${index}.color`] = 'این رنگ در رنگ‌های کالا نیست.'
    }

    const lastType = usedTypes.at(-1)
    if (!lastType || missing.length) return
    const combination = JSON.stringify(usedTypes.map((type) => options?.[type]))
    if (seen.has(combination)) {
      errors[`variants.${index}.${lastType}`] = 'گونهٔ دیگری با همین انتخاب‌ها وجود دارد.'
    }
    seen.add(combination)
  })
  return errors
}
