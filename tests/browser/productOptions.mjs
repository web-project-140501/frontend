// On /products/bynet-hoodie, check at the top and again after scrolling:
// (await import('/tests/browser/productOptions.mjs')).default()
export default function checkProductOptions() {
  const options = document.querySelectorAll('main label:has(input[type="radio"])')
  if (!options.length) throw new Error('Expected product options')
  const header = document.querySelector('header').getBoundingClientRect()
  const purchase = document
    .querySelector('main [aria-label="قیمت و موجودی"]')
    .parentElement.getBoundingClientRect()
  const visibleHeight = window.visualViewport?.height ?? window.innerHeight
  for (const option of options) {
    const box = option.getBoundingClientRect()
    if (
      box.bottom > purchase.top &&
      box.top < purchase.bottom &&
      box.left < purchase.right &&
      box.right > purchase.left
    ) {
      throw new Error('Purchase bar covers ' + option.textContent)
    }
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    if (
      y > header.bottom &&
      y < visibleHeight &&
      !option.contains(document.elementFromPoint(x, y))
    ) {
      throw new Error('Cannot tap ' + option.textContent)
    }
  }
}
