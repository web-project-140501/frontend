export function toPersianDigits(text: string) {
  return text.replace(/\d/g, (digit) => Number(digit).toLocaleString('fa-IR'))
}

// Keeps only the digits of a typed text. Accepts Persian, Arabic and English ones.
export function toEnglishDigits(text: string) {
  return text
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/\D/g, '')
}
