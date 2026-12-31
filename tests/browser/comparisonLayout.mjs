// On a phone, run after selecting the first item and again on /compare with four products.
// (await import('/tests/browser/comparisonLayout.mjs')).default()
export default function checkComparisonLayout() {
  const root = document.documentElement
  if (root.scrollWidth > root.clientWidth + 1) throw new Error('Document scrolls sideways')
  const table = document.querySelector('main table')
  if (table) {
    const widths = Array.from(table.querySelectorAll('thead th')).map(
      (cell) => cell.getBoundingClientRect().width,
    )
    if (widths.length < 3) throw new Error('Select at least two products')
    if (widths[0] + widths[1] + widths[2] > table.parentElement.clientWidth + 1)
      throw new Error('Cannot see two products at once')
    return
  }
  const first = document.querySelector('main input[type="checkbox"]:checked')
  const bar = document.querySelector('main [aria-label="انتخاب‌های مقایسه"]')
  if (!first || !bar) throw new Error('Select a product first')
  if (first.getBoundingClientRect().bottom > bar.getBoundingClientRect().top)
    throw new Error('Selection is behind the comparison strip')
}
