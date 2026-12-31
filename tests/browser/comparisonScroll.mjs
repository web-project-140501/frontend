// Use a tall comparison (e.g. the hoodie and three other products) on mobile and desktop.
export default async function checkComparisonScroll() {
  const table = document.querySelector('main table')
  const viewport = table.parentElement
  const header = document.querySelector('header')
  const summary = () => document.querySelector('[aria-label="خلاصهٔ مقایسه"]')
  const settle = () => new Promise((resolve) => setTimeout(resolve, 350))
  const start = window.scrollY + table.tHead.getBoundingClientRect().bottom
  window.scrollTo(0, start + 90)
  await settle()
  const strip = summary()
  if (!strip || header.getBoundingClientRect().bottom > 1)
    throw new Error('Scrolling down should replace the search header with a comparison summary')
  viewport.scrollLeft = -viewport.scrollWidth
  await settle()
  const cells = [...table.tHead.rows[0].cells]
  const items = [...strip.firstElementChild.children]
  if (
    cells.length !== items.length ||
    cells.some(
      (cell, i) =>
        Math.abs(cell.getBoundingClientRect().left - items[i].getBoundingClientRect().left) > 1,
    )
  )
    throw new Error('The summary is not aligned with the product columns')
  window.scrollBy(0, -30)
  await settle()
  if (
    header.getBoundingClientRect().top < 0 ||
    strip.getBoundingClientRect().top < header.getBoundingClientRect().bottom
  )
    throw new Error('The returning header obscures the summary')
  window.scrollTo(0, 0)
  viewport.scrollLeft = 0
  await settle()
  if (summary()) throw new Error('The compact summary duplicates the full header')
}
