import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

// jsdom does not implement the shared tooltip's popover API.
beforeEach(() => {
  HTMLElement.prototype.togglePopover = vi.fn()
})

test('keeps a selection across pages and disables only the fifth choice', async () => {
  const user = userEvent.setup()
  renderApp('/products')
  const pick = (i: number) =>
    screen.findByRole('button', { name: 'مقایسهٔ ' + testProducts[i].title })
  for (const i of [0, 1, 2]) await user.click(await pick(i))
  await user.click(screen.getByRole('button', { name: 'صفحهٔ بعدی' }))
  await user.click(await pick(10))
  const fifth = await pick(11)
  expect(fifth).toHaveAttribute('aria-disabled', 'true')
  expect(fifth).toHaveAccessibleDescription('حداکثر چهار کالا قابل مقایسه است')
  await user.click(fifth)
  expect(fifth).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByRole('link', { name: 'مقایسه' }).getAttribute('href')).not.toContain(
    'compare=' + testProducts[11].id,
  )
  expect(await pick(10)).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: 'صفحهٔ قبلی' }))
  expect(await pick(0)).toHaveAttribute('aria-pressed', 'true')
  await user.click(await pick(1))
  expect(await pick(3)).toHaveAttribute('aria-disabled', 'false')
  await user.click(await pick(3))
  expect(await pick(3)).toHaveAttribute('aria-pressed', 'true')
})

test('the strip removes individual choices and preserves the list query', async () => {
  const user = userEvent.setup()
  renderApp('/products?category=home&compare=phone&compare=mugs')
  const link = await screen.findByRole('link', { name: 'مقایسه' })
  expect(link).toHaveAttribute('href', '/compare?category=home&compare=phone&compare=mugs')
  await user.click(await screen.findByRole('button', { name: 'حذف گوشی هوشمند نوا از مقایسه' }))
  expect(screen.getByRole('button', { name: 'حداقل ۲ کالا' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'حذف همه' }))
  expect(screen.queryByRole('region', { name: 'انتخاب‌های مقایسه' })).not.toBeInTheDocument()
})

test('the comparison action is separate from the wishlist and card link', async () => {
  const user = userEvent.setup()
  renderApp('/products')
  const scale = await screen.findByRole('button', { name: 'مقایسهٔ هدفون بی‌سیم' })
  const heart = screen.getByRole('button', { name: 'علاقه‌مندی: هدفون بی‌سیم' })
  expect(screen.queryByRole('checkbox', { name: /مقایسهٔ/ })).toBeNull()
  await user.click(scale)
  expect(scale).toHaveAttribute('aria-pressed', 'true')
  expect(heart).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'حذف همه' }))
  expect(scale).toHaveAttribute('aria-pressed', 'false')
  await user.click(screen.getByRole('link', { name: 'هدفون بی‌سیم' }))
  expect(await screen.findByRole('heading', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
})
