// Check both steps at phone widths and after shrinking a desktop viewport to 320px.
// (await import('/tests/browser/checkoutWidth.mjs')).default()
export default function checkCheckoutWidth() {
  const steps = document.querySelector('ol[aria-label="مرحله‌های خرید"]')
  if (!steps?.querySelector('h1')) throw new Error('Open a checkout step first')
  const viewport = document.documentElement.clientWidth
  const card = steps.parentElement.getBoundingClientRect()
  for (const step of steps.querySelectorAll('a, button, h1')) {
    const box = step.getBoundingClientRect()
    if (box.left < card.left - 1 || box.right > card.right + 1) {
      throw new Error('Step outside checkout card: ' + step.textContent)
    }
  }
  for (const legend of document.querySelectorAll('main fieldset > legend')) {
    if (legend.clientWidth > legend.parentElement.clientWidth + 1) {
      throw new Error('Checkout label wider than its fieldset: ' + legend.textContent)
    }
  }
  if (document.documentElement.scrollWidth > viewport + 1) throw new Error('Page scrolls sideways')
}
