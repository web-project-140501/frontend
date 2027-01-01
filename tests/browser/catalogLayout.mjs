// Run on the unfiltered first page of /products at desktop, tablet and phone widths.
export default function checkCatalogLayout() {
  const cards = [...document.querySelectorAll('main article')]
  if (cards.length !== 10) throw new Error('Expected ten products on the first page')
  const bounds = cards.map((card) => card.getBoundingClientRect())
  const columns = bounds.filter((rect) => rect.top === bounds[0].top).length
  const expected = matchMedia('(min-width:90rem)').matches
    ? 5
    : matchMedia('(min-width:68rem)').matches
      ? 4
      : matchMedia('(min-width:38rem)').matches
        ? 3
        : 2
  if (columns !== expected) throw new Error('Unexpected number of product columns: ' + columns)
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    throw new Error('The catalog is wider than the viewport')
  // A stretched product link must leave both bottom actions reachable and the price readable.
  for (const card of cards) {
    const box = card.getBoundingClientRect()
    const image = card.querySelector('img').getBoundingClientRect()
    const buttons = [...card.querySelectorAll('button')].map((node) => node.getBoundingClientRect())
    const prices = [...card.querySelectorAll('strong,del')].map((node) =>
      node.getBoundingClientRect(),
    )
    if (
      buttons.length !== 2 ||
      buttons.some(
        (b) => b.top < image.bottom || b.bottom > box.bottom || b.width < 32 || b.height < 32,
      )
    )
      throw new Error('Expected two controls below the image')
    if (box.right - buttons[0].right > 20 || box.bottom - buttons[1].bottom > 20)
      throw new Error('Actions are not in the bottom right corner')
    if (
      buttons.some((b) =>
        prices.some(
          (p) => b.left < p.right && b.right > p.left && b.top < p.bottom && b.bottom > p.top,
        ),
      )
    )
      throw new Error('The price overlaps an action')
    if (card.scrollWidth > card.clientWidth + 1) throw new Error('Content overflows a card')
  }
  const sidebar = document.querySelector('main aside')
  if (expected >= 4) {
    const filters = sidebar.getBoundingClientRect()
    if (filters.left <= bounds[0].right) throw new Error('Products overlap the filter panel')
    if (filters.right - bounds[columns - 1].left > 1441)
      throw new Error('Catalog content exceeds 1440px')
  }
}
