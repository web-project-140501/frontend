// Open the start, end or expiration calendar in its admin form, then run:
// (await import('/tests/browser/adminCalendar.mjs')).default()
export default function checkAdminCalendar() {
  const calendar = document.querySelector('dialog[open] form [role="dialog"]')
  if (!calendar?.querySelector('[role="grid"]')) throw new Error('Open an admin calendar first')
  const dialog = calendar.closest('dialog')
  const bounds = dialog.getBoundingClientRect()
  const box = calendar.getBoundingClientRect()
  if (box.left < bounds.left - 1 || box.right > bounds.right + 1) {
    throw new Error('Calendar extends beyond the dialog')
  }
  const body = calendar.closest('form').parentElement
  if (body.scrollWidth > body.clientWidth + 1) throw new Error('Admin form scrolls sideways')
  for (const button of calendar.querySelectorAll('button:enabled')) {
    const rect = button.getBoundingClientRect()
    const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
    if (!button.contains(target)) throw new Error('Calendar button is clipped: ' + button.ariaLabel)
  }
}
