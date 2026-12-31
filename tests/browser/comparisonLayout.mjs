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
    const cells = Array.from(table.querySelectorAll('tr > :not(:first-child)'))
    if (cells.some((cell) => getComputedStyle(cell).textAlign !== 'center'))
      throw new Error('Product columns are not centered')
    if (cells.some((cell) => cell.scrollWidth > cell.clientWidth + 1))
      throw new Error('A product value overflows its column')
    const labels = table.querySelectorAll('tbody th')
    if (Array.from(labels).some((cell) => getComputedStyle(cell).verticalAlign !== 'middle'))
      throw new Error('Row labels are not vertically centered')
    return
  }
  const first = document.querySelector(
    'main article button[aria-label^="مقایسهٔ "][aria-pressed="true"]',
  )
  const bar = document.querySelector('main [aria-label="انتخاب‌های مقایسه"]')
  if (!first || !bar) throw new Error('Select a product first')
  if (first.getBoundingClientRect().bottom > bar.getBoundingClientRect().top)
    throw new Error('Selection is behind the comparison strip')
}
